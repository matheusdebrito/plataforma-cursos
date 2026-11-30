import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { ThemeToggle } from './ThemeToggle';
import { Brand } from './Brand';

function titleFor(path: string) {
  if (path === '/') return 'Início';
  if (path === '/courses') return 'Meus cursos';
  if (path.startsWith('/manage/courses')) return 'Gerenciamento';
  if (path === '/courses/new') return 'Novo curso';
  if (path.endsWith('/edit')) return 'Editar curso';
  if (path.endsWith('/lessons')) return 'Gerenciar aulas';
  if (path.endsWith('/share')) return 'Compartilhamento';
  return 'Detalhes do curso';
}

export function Header({
  menuOpen,
  onMenuToggle,
}: {
  menuOpen: boolean;
  onMenuToggle: () => void;
}) {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  return (
    <header className="sticky top-0 z-sticky flex min-h-16 items-center justify-between gap-2 border-b border-border bg-bg-sidebar px-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onMenuToggle}
          aria-controls="mobile-navigation"
          aria-expanded={menuOpen}
          aria-label="Abrir menu"
          className="shrink-0 rounded-lg p-2 text-text-primary hover:bg-bg-tertiary lg:hidden"
        >
          <Menu size={22} />
        </button>
        <div className="lg:hidden">
          <Brand compact />
        </div>
        <span className="hidden truncate text-sm font-medium text-text-secondary sm:block">
          {titleFor(pathname)}
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link
          to="/courses/new"
          aria-label="Novo curso"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-semibold text-primary-on hover:bg-primary-hover"
        >
          <Plus size={19} />
          <span className="hidden sm:inline">Novo curso</span>
        </Link>
        <ThemeToggle />
        <button
          type="button"
          aria-label="Sair da conta"
          title="Sair da conta"
          onClick={() => {
            void logout().catch(() => undefined);
          }}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
        >
          <LogOut size={19} />
          <span className="hidden xl:inline">Sair</span>
        </button>
      </div>
    </header>
  );
}
