# Autenticação - JWT, Refresh Tokens e Middlewares

## 🔐 Visão Geral

| Componente | Tecnologia | Configuração |
|------------|------------|--------------|
| **Access Token** | JWT (HS256) | 15 minutos, no header `Authorization: Bearer` |
| **Refresh Token** | JWT (HS256) | 7 dias, httpOnly cookie + rotation |
| **Password Hash** | bcrypt | Cost 12 |
| **Rate Limit Auth** | express-rate-limit | 5 req/min em `/auth/*` |

---

## 🎫 Access Token (JWT)

### Payload
```typescript
interface AccessTokenPayload {
  sub: string;           // userId
  login: string;         // user login
  iat: number;           // issued at
  exp: number;           // expires at (15min)
  type: 'access';
}
```

### Geração
```typescript
// config/jwt.ts
import jwt from 'jsonwebtoken';
import { randomBytes } from 'crypto';

const ACCESS_SECRET = process.env.JWT_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '15m';
const REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || '7d';

export const jwtService = {
  generateAccessToken(userId: string, login: string): string {
    return jwt.sign(
      { sub: userId, login, type: 'access' },
      ACCESS_SECRET,
      { expiresIn: ACCESS_EXPIRY }
    );
  },

  verifyAccessToken(token: string): AccessTokenPayload {
    return jwt.verify(token, ACCESS_SECRET) as AccessTokenPayload;
  },

  generateRefreshToken(): string {
    // Token opaco (random) - não contém payload sensível
    return randomBytes(64).toString('hex');
  },

  async generateTokens(userId: string, login: string) {
    const accessToken = this.generateAccessToken(userId, login);
    const refreshToken = this.generateRefreshToken();
    return { accessToken, refreshToken };
  },
};
```

---

## 🔄 Refresh Token (Rotation + Reuse Detection)

### Fluxo
```
1. Login/Register → Access Token (15min) + Refresh Token (7d)
2. Access Token expira → Frontend intercepta 401
3. Frontend chama POST /auth/refresh com cookie httpOnly
4. Backend valida refresh token no banco
5. Se válido: REVOGA o antigo + gera NOVO par (rotation)
6. Retorna novo Access Token + novo Refresh Token (cookie)
7. Frontend repete request original com novo Access Token
```

### Armazenamento no Banco
```prisma
model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique  // Hash do token (não guardar plain)
  expiresAt DateTime
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

### Implementação do Refresh
```typescript
// modules/auth/auth.service.ts
async refresh(refreshToken: string) {
  // 1. Hash do token para buscar no banco (não guardar plain text)
  const tokenHash = hashToken(refreshToken);
  
  const stored = await prisma.refreshToken.findUnique({ where: { token: tokenHash } });
  
  if (!stored) {
    // Reuse detection: token não existe = possível roubo
    await this.revokeAllUserTokens(stored?.userId); // Revogar todos se suspeito
    throw new AppError('Refresh token inválido', 401);
  }
  
  if (stored.expiresAt < new Date()) {
    await prisma.refreshToken.delete({ where: { id: stored.id } });
    throw new AppError('Refresh token expirado', 401);
  }

  // 2. ROTATION: Revoga o token usado
  await prisma.refreshToken.delete({ where: { id: stored.id } });

  // 3. Gera novo par
  const tokens = await jwtService.generateTokens(stored.userId);
  const newRefreshHash = hashToken(tokens.refreshToken);
  
  await prisma.refreshToken.create({
    data: {
      userId: stored.userId,
      token: newRefreshHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return tokens;
}

private hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async revokeAllUserTokens(userId: string) {
  await prisma.refreshToken.deleteMany({ where: { userId } });
}
```

### Cookie httpOnly (Backend)
```typescript
// auth.controller.ts
login = async (req: Request, res: Response) => {
  const { accessToken, refreshToken } = await authService.login(req.body);
  
  // Set httpOnly cookie para refresh token
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', // ou 'none' se cross-site com secure:true
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dias
    path: '/api/v1/auth', // Apenas para rotas de auth
  });
  
  // Access token no body (não em cookie)
  res.json({ 
    success: true, 
    data: { user: sanitizedUser, accessToken } 
  });
};

refresh = async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) throw new AppError('Refresh token não encontrado', 401);
  
  const tokens = await authService.refresh(refreshToken);
  
  res.cookie('refreshToken', tokens.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/v1/auth',
  });
  
  res.json({ success: true, data: { accessToken: tokens.accessToken } });
};

logout = async (req: AuthRequest, res: Response) => {
  const refreshToken = req.cookies?.refreshToken;
  if (refreshToken) {
    await authService.logout(req.user!.id, refreshToken);
  }
  
  res.clearCookie('refreshToken', { path: '/api/v1/auth' });
  res.json({ success: true, message: 'Logout realizado' });
};
```

---

## 🛡️ Middleware de Autenticação

```typescript
// middlewares/auth.ts
import { Request, Response, NextFunction } from 'express';
import { jwtService } from '../config/jwt';
import { AppError } from '../utils/helpers';

export interface AuthRequest extends Request {
  user?: { id: string; login: string };
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('Token de acesso não fornecido', 401);
    }

    const token = authHeader.split(' ')[1];
    const payload = jwtService.verifyAccessToken(token);
    
    // Verifica se é access token (não refresh)
    if (payload.type !== 'access') {
      throw new AppError('Tipo de token inválido', 401);
    }

    req.user = { id: payload.sub, login: payload.login };
    next();
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError('Token expirado', 401);
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AppError('Token inválido', 401);
    }
    throw new AppError('Falha na autenticação', 401);
  }
};

// Middleware opcional - não falha se não tiver token
export const optionalAuthMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const payload = jwtService.verifyAccessToken(token);
      if (payload.type === 'access') {
        req.user = { id: payload.sub, login: payload.login };
      }
    }
    next();
  } catch {
    next(); // Ignora erro
  }
};
```

---

## 🔒 Proteção de Rotas

### Rotas Públicas (Sem Auth)
```
POST   /api/v1/auth/login
POST   /api/v1/auth/register
POST   /api/v1/auth/refresh
```

### Rotas Protegidas (Com Auth)
```
GET    /api/v1/auth/me
PUT    /api/v1/auth/password
POST   /api/v1/auth/logout

GET    /api/v1/users/me
PUT    /api/v1/users/me
PUT    /api/v1/users/me/password

GET    /api/v1/courses
POST   /api/v1/courses
GET    /api/v1/courses/:id
PUT    /api/v1/courses/:id
DELETE /api/v1/courses/:id
POST   /api/v1/courses/:id/share
DELETE /api/v1/courses/:id/share/:userId

GET    /api/v1/courses/:id/lessons
POST   /api/v1/courses/:id/lessons
GET    /api/v1/courses/:id/lessons/:lessonId
PUT    /api/v1/courses/:id/lessons/:lessonId
DELETE /api/v1/courses/:id/lessons/:lessonId
PUT    /api/v1/courses/:id/lessons/reorder
```

### Registro de Rotas (routes.ts)
```typescript
import { Router } from 'express';
import { authRoutes } from './modules/auth/auth.routes';
import { userRoutes } from './modules/users/user.routes';
import { courseRoutes } from './modules/courses/course.routes';
import { lessonRoutes } from './modules/lessons/lesson.routes';
import { authMiddleware } from './middlewares/auth';

const router = Router();

// Públicas
router.use('/auth', authRoutes);

// Protegidas - todas abaixo precisam de auth
router.use(authMiddleware);

router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use('/courses/:courseId/lessons', lessonRoutes);

export { router };
```

---

## 🚫 Rate Limiting

```typescript
// middlewares/rateLimiter.ts
import rateLimit from 'express-rate-limit';

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests por IP
  message: { success: false, error: 'Muitas requisições, tente novamente mais tarde' },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 5, // 5 tentativas por minuto
  message: { success: false, error: 'Muitas tentativas de login, aguarde 1 minuto' },
  skipSuccessfulRequests: true, // Não conta sucessos
});

// Uso em auth.routes.ts
router.post('/login', authRateLimiter, validate(loginSchema), authController.login);
router.post('/register', authRateLimiter, validate(registerSchema), authController.register);
```

---

## 🔐 Senhas - Bcrypt

```typescript
// utils/helpers.ts
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

export const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

// Validação de força da senha (opcional)
export const validatePasswordStrength = (password: string): { valid: boolean; message?: string } => {
  if (password.length < 8) return { valid: false, message: 'Mínimo 8 caracteres' };
  if (!/[A-Z]/.test(password)) return { valid: false, message: 'Pelo menos uma maiúscula' };
  if (!/[a-z]/.test(password)) return { valid: false, message: 'Pelo menos uma minúscula' };
  if (!/[0-9]/.test(password)) return { valid: false, message: 'Pelo menos um número' };
  if (!/[!@#$%^&*]/.test(password)) return { valid: false, message: 'Pelo menos um símbolo' };
  return { valid: true };
};
```

---

## 📱 Frontend - Integração Auth

### AuthContext (React)
```typescript
// contexts/AuthContext.tsx
interface AuthContextType {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginDTO) => Promise<void>;
  register: (data: RegisterDTO) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() => 
    localStorage.getItem('accessToken')
  );
  const [isLoading, setIsLoading] = useState(true);

  // Inicializa - verifica se tem token e busca user
  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const { data } = await api.get('/auth/me');
          setUser(data);
        } catch {
          localStorage.removeItem('accessToken');
        }
      }
      setIsLoading(false);
    };
    init();
  }, []);

  const login = async (credentials: LoginDTO) => {
    const { data } = await api.post('/auth/login', credentials);
    const { user, accessToken } = data;
    localStorage.setItem('accessToken', accessToken);
    setAccessToken(accessToken);
    setUser(user);
  };

  const register = async (data: RegisterDTO) => {
    const { data: response } = await api.post('/auth/register', data);
    const { user, accessToken } = response;
    localStorage.setItem('accessToken', accessToken);
    setAccessToken(accessToken);
    setUser(user);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      localStorage.removeItem('accessToken');
      setAccessToken(null);
      setUser(null);
    }
  };

  const refreshToken = async () => {
    const { data } = await api.post('/auth/refresh');
    localStorage.setItem('accessToken', data.accessToken);
    setAccessToken(data.accessToken);
  };

  return (
    <AuthContext.Provider value={{
      user,
      accessToken,
      isAuthenticated: !!user,
      isLoading,
      login,
      register,
      logout,
      refreshToken,
    }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### Axios Interceptor (Auto-refresh)
```typescript
// services/api.ts (já mostrado no FRONTEND_GUIDE.md)
// Intercepta 401 -> chama /auth/refresh -> retry request original
```

---

## 🧪 Testes de Autenticação

```typescript
// tests/auth.test.ts
describe('Auth Flow', () => {
  it('login retorna access + refresh token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ login: 'admin', password: 'admin123' })
      .expect(200);
    
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.headers['set-cookie']).toBeDefined();
    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toContain('refreshToken=');
    expect(cookie).toContain('HttpOnly');
  });

  it('refresh token rotation funciona', async () => {
    // Login
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ login: 'admin', password: 'admin123' });
    
    const cookie = loginRes.headers['set-cookie'][0];
    
    // Refresh
    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookie)
      .expect(200);
    
    expect(refreshRes.body.data.accessToken).toBeDefined();
    expect(refreshRes.body.data.accessToken).not.toBe(loginRes.body.data.accessToken);
    
    // Novo cookie
    const newCookie = refreshRes.headers['set-cookie'][0];
    expect(newCookie).toBeDefined();
  });

  it('access token expira em 15min', async () => {
    // Decodificar JWT e verificar exp
    const token = 'eyJ...'; // do login
    const payload = jwt.decode(token) as any;
    const expiryMinutes = (payload.exp * 1000 - Date.now()) / 60000;
    expect(expiryMinutes).toBeLessThanOrEqual(15);
    expect(expiryMinutes).toBeGreaterThan(14);
  });

  it('rejecta token inválido', async () => {
    await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer token-invalido')
      .expect(401);
  });
});
```

---

## 📋 Checklist de Segurança Auth

- [ ] JWT_SECRET forte (mín 32 chars, aleatório)
- [ ] JWT_REFRESH_SECRET diferente do JWT_SECRET
- [ ] Access token expira em 15min
- [ ] Refresh token em httpOnly cookie (não localStorage)
- [ ] Refresh token rotation implementado
- [ ] Reuse detection (revoga todos se token reusado)
- [ ] Bcrypt cost 12+
- [ ] Rate limiting em /auth/*
- [ ] HTTPS em produção (secure cookies)
- [ ] SameSite: lax ou none+secure
- [ ] CORS configurado apenas para frontend
- [ ] Logout revoga refresh token no banco
- [ ] Logout everywhere (revoga todos tokens do user)

> Atualização PR #2: consulte docs/DECISOES-TECNICAS.md e docs/VALIDACAO.md para os contratos alterados e o estado de validação. Refresh por POST, mídia privada por GET /api/v1/media/lessons/:id e /api/v1/media/courses/:id (sessão HttpOnly + autorização), listagem com status/sort e GET /api/v1/courses/summary. Upload temporário e sem servir /uploads publicamente. A entrega está em draft, não homologada.
