import { RegisterForm } from '../components/forms';
import { Link } from 'react-router-dom';

export const RegisterPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-primary p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link to="/" className="mb-6 inline-flex items-center justify-center gap-2">
            <svg className="h-12 w-12 text-primary" fill="currentColor" viewBox="0 0 100 100">
              <rect width="100" height="100" rx="20" fill="url(#grad)" />
              <path d="M25 35 L50 20 L75 35 L75 65 L50 80 L25 65 Z" fill="white" opacity="0.9" />
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                  <stop offset="100%" stopColor="#60a5fa" stopOpacity={1} />
                </linearGradient>
              </defs>
            </svg>
            <span className="text-2xl font-bold text-text-primary">Plataforma de Cursos</span>
          </Link>
          <h1 className="text-2xl font-bold text-text-primary">Crie sua conta</h1>
          <p className="mt-2 text-text-muted">Comece a criar e compartilhar cursos hoje mesmo</p>
        </div>

        {/* Form Card */}
        <div className="rounded-xl border border-border bg-bg-secondary p-8 shadow-sm">
          <RegisterForm />
        </div>

        <p className="mt-6 text-center text-sm text-text-muted">
          Ao continuar, você concorda com nossos
          <a href="#" className="text-primary hover:underline">
            Termos de Uso
          </a>
          e
          <a href="#" className="text-primary hover:underline">
            Política de Privacidade
          </a>
        </p>
      </div>

      <svg style={{ position: 'absolute', width: 0, height: 0 }}>
        <defs>
          <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#60a5fa" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
