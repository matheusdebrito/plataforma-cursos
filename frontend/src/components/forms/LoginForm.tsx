import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button, Input } from '../ui';


export const LoginForm = () => {
  const { login, isLoading } = useAuth();
  const [formData, setFormData] = useState({
    login: '',
    password: '',
    remember: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login({
        login: formData.login,
        password: formData.password,
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao fazer login. Verifique suas credenciais.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {error && (
        <div
          className="rounded-lg border border-error bg-error-light p-4 text-sm text-error"
          role="alert"
        >
          {error}
        </div>
      )}

      <Input
        label="Login ou Email"
        name="login"
        type="text"
        value={formData.login}
        onChange={handleChange}
        placeholder="Digite seu login"
        autoComplete="username"
        required
        error={error && !formData.login ? 'Login é obrigatório' : undefined}
        fullWidth
      />

      <div className="relative">
        <Input
          label="Senha"
          name="password"
          type={showPassword ? 'text' : 'password'}
          value={formData.password}
          onChange={handleChange}
          placeholder="Digite sua senha"
          autoComplete="current-password"
          required
          error={error && !formData.password ? 'Senha é obrigatória' : undefined}
          fullWidth
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[38px] text-text-muted transition-colors hover:text-text-primary"
          aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
        >
          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>

      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            name="remember"
            checked={formData.remember}
            onChange={handleChange}
            className="h-4 w-4 rounded border-border text-primary focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-primary"
          />
          <span className="text-sm text-text-secondary">Lembrar-me</span>
        </label>
        <Link to="/forgot-password" className="text-sm text-primary hover:underline">
          Esqueci a senha
        </Link>
      </div>

      <Button type="submit" fullWidth size="lg" loading={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="h-5 w-5" />
            Entrando...
          </>
        ) : (
          'Entrar'
        )}
      </Button>

      <p className="text-center text-sm text-text-muted">
        Não tem conta?{' '}
        <Link to="/register" className="font-medium text-primary hover:underline">
          Cadastre-se
        </Link>
      </p>
    </form>
  );
};
