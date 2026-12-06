# Sistema de Temas - Light/Dark Mode

## 🎯 Visão Geral

| Feature | Implementação |
|---------|---------------|
| **Temas** | Light (padrão) + Dark |
| **Persistência** | localStorage (`theme`) |
| **Detecção Sistema** | `prefers-color-scheme` (fallback) |
| **Toggle** | Botão no Header (Sol/Lua) |
| **CSS Variables** | Variáveis customizadas + Tailwind `darkMode: 'class'` |
| **Sem Flash** | Script inline no `index.html` para aplicar tema antes do paint |

---

## 🏗️ Arquitetura

```
src/
├── contexts/
│   └── ThemeContext.tsx      # Provider + hook useTheme
├── styles/
│   ├── variables.css         # CSS Custom Properties (light) + aliases da referência
│   ├── themes.css            # Override .dark { ... }
│   ├── reference.css         # CSS portado de layout-plataforma-cursos-preto.html
│   └── globals.css           # Base + utilitários (importado antes do reference.css)
├── components/layout/
│   └── ThemeToggle.tsx       # Botão sol/lua
└── hooks/
    └── useTheme.ts           # Hook tipado
```

---

## 🎨 CSS Variables

### styles/variables.css (Light Theme - Padrão)
```css
:root {
  /* === Cores Base === */
  --color-bg-primary: #f7f7f7;        /* Fundo da página */
  --color-bg-secondary: #ffffff;      /* Superfícies/cards */
  --color-bg-tertiary: #ededed;       /* Hover/soft */
  --color-bg-inverse: #171717;        /* Banners/contraste */

  --color-text-primary: #171717;      /* Texto principal */
  --color-text-secondary: #626262;    /* Texto secundário */
  --color-text-muted: #737373;        /* Placeholders/legendas */
  --color-text-inverse: #ffffff;

  --color-border: #e4e4e4;            /* Bordas padrão */
  --color-border-focus: #737373;      /* Focus rings */
  --color-border-error: #d24161;

  /* === Accent / Brand (preto) === */
  --color-accent: #171717;
  --color-accent-hover: #333333;
  --color-accent-light: #ededed;
  --color-accent-text: #ffffff;

  /* === Semantic === */
  --color-success: #14835d;
  --color-success-light: #e5f6ee;
  --color-success-text: #14835d;

  --color-warning: #9a620a;
  --color-warning-light: #fff3db;
  --color-warning-text: #805718;

  --color-error: #a81c3c;
  --color-error-light: #fff1f2;
  --color-error-text: #a81c3c;
  
  /* === Sombras === */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
  
  /* === Border Radius === */
  --radius-sm: 0.375rem;  /* 6px  - pills */
  --radius-md: 0.5rem;    /* 8px  - inputs */
  --radius-lg: 0.5625rem; /* 9px  - botões */
  --radius-xl: 0.875rem;  /* 14px - cards */
  --radius-full: 9999px;
  
  /* === Transições === */
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --transition-slow: 350ms ease;
  
  /* === Z-Index === */
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-fixed: 300;
  --z-modal-backdrop: 400;
  --z-modal: 500;
  --z-popover: 600;
  --z-tooltip: 700;
  --z-toast: 800;
}
```

### styles/themes.css (Dark Theme Override)
```css
/* Aplicado quando <html class="dark"> ou <html data-theme="dark"> */
.dark {
  /* === Cores Base === */
  --color-bg-primary: #0f0f0f;
  --color-bg-secondary: #171717;
  --color-bg-tertiary: #262626;
  --color-bg-inverse: #fafafa;

  --color-text-primary: #fafafa;
  --color-text-secondary: #b3b3b3;
  --color-text-muted: #8a8a8a;
  --color-text-inverse: #171717;

  --color-border: #2e2e2e;
  --color-border-focus: #a3a3a3;
  --color-border-error: #f87171;

  /* === Accent === */
  --color-accent: #fafafa;
  --color-accent-hover: #e5e5e5;
  --color-accent-light: #262626;
  --color-accent-text: #171717;

  /* === Semantic === */
  --color-success: #34d399;
  --color-success-light: #0b2e24;
  --color-success-text: #a7f3d0;

  --color-warning: #fbbf24;
  --color-warning-light: #3a2a0b;
  --color-warning-text: #fde68a;

  --color-error: #f87171;
  --color-error-light: #3a1218;
  --color-error-text: #fecaca;
  
  /* === Sombras (mais sutis no dark) === */
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.3);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.3);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.4), 0 4px 6px -4px rgb(0 0 0 / 0.3);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.4), 0 8px 10px -6px rgb(0 0 0 / 0.3);
}

/* Transição suave ao trocar tema */
* {
  transition: 
    background-color var(--transition-normal),
    border-color var(--transition-normal),
    color var(--transition-normal),
    fill var(--transition-normal),
    stroke var(--transition-normal);
}
```

---

## ⚙️ Tailwind Config

### tailwind.config.js
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Usa classe .dark no <html>
  theme: {
    extend: {
      colors: {
        // Mapear CSS variables para uso no Tailwind
        primary: {
          DEFAULT: 'var(--color-accent)',
          hover: 'var(--color-accent-hover)',
          light: 'var(--color-accent-light)',
          text: 'var(--color-accent-text)',
        },
        bg: {
          primary: 'var(--color-bg-primary)',
          secondary: 'var(--color-bg-secondary)',
          tertiary: 'var(--color-bg-tertiary)',
          inverse: 'var(--color-bg-inverse)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted: 'var(--color-text-muted)',
          inverse: 'var(--color-text-inverse)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
          focus: 'var(--color-border-focus)',
          error: 'var(--color-border-error)',
        },
        success: {
          DEFAULT: 'var(--color-success)',
          light: 'var(--color-success-light)',
          text: 'var(--color-success-text)',
        },
        warning: {
          DEFAULT: 'var(--color-warning)',
          light: 'var(--color-warning-light)',
          text: 'var(--color-warning-text)',
        },
        error: {
          DEFAULT: 'var(--color-error)',
          light: 'var(--color-error-light)',
          text: 'var(--color-error-text)',
        },
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        xl: 'var(--shadow-xl)',
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        full: 'var(--radius-full)',
      },
      transitionDuration: {
        fast: '150ms',
        normal: '250ms',
        slow: '350ms',
      },
      zIndex: {
        dropdown: 'var(--z-dropdown)',
        sticky: 'var(--z-sticky)',
        fixed: 'var(--z-fixed)',
        modalBackdrop: 'var(--z-modal-backdrop)',
        modal: 'var(--z-modal)',
        popover: 'var(--z-popover)',
        tooltip: 'var(--z-tooltip)',
        toast: 'var(--z-toast)',
      },
    },
  },
  plugins: [],
}
```

---

## 📱 Uso nos Componentes

### Classes Tailwind com Variables
```tsx
// Botão Primary
<button className="
  px-4 py-2 rounded-lg 
  bg-primary text-primary-text 
  hover:bg-primary-hover 
  focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-primary
  transition-colors duration-normal
  disabled:opacity-50 disabled:cursor-not-allowed
">
  Salvar
</button>

// Card
<div className="
  bg-bg-secondary border border-border 
  rounded-xl shadow-md p-6
">
  <h3 className="text-text-primary font-semibold mb-2">Título</h3>
  <p className="text-text-secondary">Descrição</p>
</div>

// Input
<input className="
  w-full px-4 py-2.5 
  bg-bg-primary border border-border 
  rounded-lg text-text-primary placeholder:text-text-muted
  focus:outline-none focus:ring-2 focus:ring-border-focus focus:border-transparent
  transition-all duration-fast
" />
```

### Evitar Classes Hardcoded
```tsx
// ❌ Ruim - não muda com tema
<div className="bg-white text-gray-900 border-gray-200">

// ✅ Bom - usa variables
<div className="bg-bg-primary text-text-primary border-border">
```

---

## 🔧 ThemeContext

### contexts/ThemeContext.tsx
```typescript
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  resolvedTheme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as Theme) || 'light';
    }
    return 'light';
  });
  
  const [resolvedTheme, setResolvedTheme] = useState<Theme>(theme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('theme') as Theme | null;
    if (stored) {
      setThemeState(stored);
      setResolvedTheme(stored);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setResolvedTheme('dark');
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
    setResolvedTheme(theme);
  }, [theme, mounted]);

  // Escuta mudanças do sistema
  useEffect(() => {
    if (!mounted) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem('theme')) {
        setResolvedTheme(e.matches ? 'dark' : 'light');
        setThemeState(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [mounted]);

  const toggleTheme = () => setThemeState(prev => prev === 'light' ? 'dark' : 'light');
  const setTheme = (t: Theme) => setThemeState(t);

  if (!mounted) return <>{children}</>;

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  return context;
};
```

---

## 🎛️ ThemeToggle Component

### components/layout/ThemeToggle.tsx
```tsx
import { useTheme } from '../../hooks/useTheme';

export const ThemeToggle = () => {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="
        p-2 rounded-lg 
        bg-bg-secondary hover:bg-bg-tertiary 
        text-text-primary
        transition-all duration-fast
        focus:outline-none focus:ring-2 focus:ring-border-focus
      "
      aria-label={resolvedTheme === 'dark' ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
      title={resolvedTheme === 'dark' ? 'Modo claro' : 'Modo escuro'}
    >
      {resolvedTheme === 'dark' ? (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      )}
    </button>
  );
};
```

---

## ⚡ Prevenção de Flash (FOUC)

### index.html (Script Inline no `<head>`)
```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  
  <!-- Theme initialization script (MUST be before styles) -->
  <script>
    (function() {
      try {
        var theme = localStorage.getItem('theme');
        var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        var effectiveTheme = theme || (systemDark ? 'dark' : 'light');
        document.documentElement.classList.add(effectiveTheme);
      } catch (e) {
        document.documentElement.classList.add('light');
      }
    })();
  </script>
  
  <title>Plataforma de Cursos</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

---

## 🎨 Paleta de Cores Completa

### Light Theme
| Uso | Hex | Tailwind Class |
|-----|-----|----------------|
| Background Principal | `#f7f7f7` | `bg-bg-primary` |
| Background Cards/Inputs | `#ffffff` | `bg-bg-secondary` |
| Background Hover/Borders | `#ededed` | `bg-bg-tertiary` |
| Texto Principal | `#171717` | `text-text-primary` |
| Texto Secundário | `#626262` | `text-text-secondary` |
| Texto Muted | `#737373` | `text-text-muted` |
| Border Padrão | `#e4e4e4` | `border-border` |
| Border Focus | `#737373` | `border-border-focus` |
| Primary (preto) | `#171717` | `bg-primary` / `text-primary` |
| Success Green | `#14835d` | `bg-success` / `text-success` |
| Warning Amber | `#9a620a` | `bg-warning` / `text-warning` |
| Error Red | `#a81c3c` | `bg-error` / `text-error` |

### Dark Theme
| Uso | Hex | Tailwind Class |
|-----|-----|----------------|
| Background Principal | `#0f0f0f` | `bg-bg-primary` |
| Background Cards/Inputs | `#171717` | `bg-bg-secondary` |
| Background Hover/Borders | `#262626` | `bg-bg-tertiary` |
| Texto Principal | `#fafafa` | `text-text-primary` |
| Texto Secundário | `#b3b3b3` | `text-text-secondary` |
| Texto Muted | `#8a8a8a` | `text-text-muted` |
| Border Padrão | `#2e2e2e` | `border-border` |
| Border Focus | `#a3a3a3` | `border-border-focus` |
| Primary (branco) | `#fafafa` | `bg-primary` / `text-primary` |
| Success Green | `#34d399` | `bg-success` / `text-success` |
| Warning Amber | `#fbbf24` | `bg-warning` / `text-warning` |
| Error Red | `#f87171` | `bg-error` / `text-error` |

---

## ✅ Checklist de Implementação

- [ ] CSS Variables definidas em `variables.css`
- [ ] Dark overrides em `themes.css`
- [ ] `darkMode: 'class'` no `tailwind.config.js`
- [ ] Cores mapeadas no `tailwind.config.js` (extend.colors)
- [ ] `ThemeProvider` envolve app em `main.tsx`
- [ ] Script anti-FOUC no `index.html` (antes do CSS)
- [ ] `ThemeToggle` no Header
- [ ] Todos componentes usam classes semânticas (`bg-bg-primary`, `text-text-primary`)
- [ ] Testado: toggle persiste no localStorage
- [ ] Testado: detecta preferência do sistema
- [ ] Testado: transição suave entre temas
- [ ] Testado: no mobile e desktop
- [ ] Testado: componentes de terceiros (ex: modais, dropdowns) respeitam tema