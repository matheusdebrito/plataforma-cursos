import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-bg-secondary">
      <div className="mx-auto flex w-full max-w-[1450px] flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <Logo />
          <p className="text-xs text-text-muted">
            © {currentYear} Plataforma de Cursos. Crie, organize e compartilhe conhecimento.
          </p>
        </div>
        <nav
          className="flex items-center gap-5 text-xs font-semibold text-text-secondary"
          aria-label="Rodapé"
        >
          <Link to="/" className="transition-colors hover:text-text-primary">
            Visão geral
          </Link>
          <Link to="/courses/new" className="transition-colors hover:text-text-primary">
            Novo curso
          </Link>
        </nav>
      </div>
    </footer>
  );
};
