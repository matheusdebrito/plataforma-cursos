import { Link } from 'react-router-dom';
import { Github, Twitter, Mail, Heart } from 'lucide-react';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="mb-4 flex items-center gap-2">
              <svg className="h-8 w-8 text-primary" fill="currentColor" viewBox="0 0 100 100">
                <rect width="100" height="100" rx="20" fill="url(#grad)" />
                <path d="M25 35 L50 20 L75 35 L75 65 L50 80 L25 65 Z" fill="white" opacity="0.9" />
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={1} />
                    <stop offset="100%" stopColor="#60a5fa" stopOpacity={1} />
                  </linearGradient>
                </defs>
              </svg>
              <span className="text-xl font-bold text-text-primary">Plataforma de Cursos</span>
            </Link>
            <p className="max-w-md text-sm text-text-muted">
              Plataforma completa para criação e gerenciamento de cursos online com aulas em vídeo,
              compartilhamento e acompanhamento de progresso.
            </p>
            <div className="mt-6 flex gap-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-muted transition-colors hover:text-primary"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-muted transition-colors hover:text-primary"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="mailto:contato@exemplo.com"
                className="text-text-muted transition-colors hover:text-primary"
              >
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Links úteis */}
          <div>
            <h3 className="mb-4 font-semibold text-text-primary">Produto</h3>
            <ul className="space-y-2 text-sm text-text-muted">
              <li>
                <Link to="/courses/new" className="transition-colors hover:text-primary">
                  Criar Curso
                </Link>
              </li>
              <li>
                <Link to="#" className="transition-colors hover:text-primary">
                  Preços
                </Link>
              </li>
              <li>
                <Link to="#" className="transition-colors hover:text-primary">
                  Recursos
                </Link>
              </li>
              <li>
                <Link to="#" className="transition-colors hover:text-primary">
                  Integrações
                </Link>
              </li>
              <li>
                <Link to="#" className="transition-colors hover:text-primary">
                  Changelog
                </Link>
              </li>
            </ul>
          </div>

          {/* Suporte */}
          <div>
            <h3 className="mb-4 font-semibold text-text-primary">Suporte</h3>
            <ul className="space-y-2 text-sm text-text-muted">
              <li>
                <Link to="#" className="transition-colors hover:text-primary">
                  Central de Ajuda
                </Link>
              </li>
              <li>
                <Link to="#" className="transition-colors hover:text-primary">
                  Documentação
                </Link>
              </li>
              <li>
                <Link to="#" className="transition-colors hover:text-primary">
                  Comunidade
                </Link>
              </li>
              <li>
                <Link to="#" className="transition-colors hover:text-primary">
                  Contato
                </Link>
              </li>
              <li>
                <Link to="#" className="transition-colors hover:text-primary">
                  Status do Sistema
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-text-muted">
              © {currentYear} Plataforma de Cursos. Todos os direitos reservados.
            </p>
            <div className="flex items-center gap-6 text-sm text-text-muted">
              <Link to="#" className="transition-colors hover:text-primary">
                Privacidade
              </Link>
              <Link to="#" className="transition-colors hover:text-primary">
                Termos de Uso
              </Link>
              <Link to="#" className="transition-colors hover:text-primary">
                Cookies
              </Link>
            </div>
          </div>
        </div>

        <svg style={{ position: 'absolute', width: 0, height: 0 } as any}>
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </footer>
  );
};
