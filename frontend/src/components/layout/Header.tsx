import { useLocation } from 'react-router-dom';
import { ChevronDown, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Avatar, Dropdown } from '../ui';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  onOpenSidebar: () => void;
  sidebarOpen: boolean;
}

const getPageTitle = (pathname: string): string => {
  if (pathname === '/') return 'Visão geral';
  if (pathname === '/courses/new') return 'Novo curso';
  if (/^\/courses\/[^/]+\/lessons\/[^/]+$/.test(pathname)) return 'Aula';
  if (/^\/courses\/[^/]+\/lessons$/.test(pathname)) return 'Gerenciar aulas';
  if (/^\/courses\/[^/]+\/share$/.test(pathname)) return 'Compartilhar curso';
  if (/^\/courses\/[^/]+\/edit$/.test(pathname)) return 'Editar curso';
  if (/^\/courses\/[^/]+$/.test(pathname)) return 'Detalhes do curso';
  return 'Plataforma';
};

export const Header = ({ onOpenSidebar, sidebarOpen }: HeaderProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const handleUserAction = (value: string) => {
    if (value === 'logout') void logout();
  };

  return (
    <header className="sticky top-0 z-[var(--z-sticky)] flex h-[69px] items-center justify-between gap-3 border-b border-border bg-bg-secondary px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="grid h-9 w-9 flex-none place-items-center rounded-md border border-border bg-bg-secondary text-text-secondary transition-colors hover:bg-bg-primary hover:text-text-primary lg:hidden"
          aria-label="Abrir menu"
          aria-controls="app-sidebar"
          aria-expanded={sidebarOpen}
        >
          <Menu className="h-5 w-5" />
        </button>
        <p className="truncate text-[15px] font-bold text-text-primary">
          {getPageTitle(location.pathname)}
        </p>
      </div>

      <div className="flex flex-none items-center gap-2 sm:gap-3">
        <ThemeToggle />

        <Dropdown
          trigger={
            <span className="flex items-center gap-2 rounded-md px-1.5 py-1.5 transition-colors hover:bg-bg-primary sm:px-2">
              <span className="sr-only">Menu do usuário</span>
              <Avatar src={user?.avatarUrl} name={user?.name || user?.login} size="sm" />
              <span className="hidden max-w-[140px] truncate text-sm font-semibold text-text-primary sm:block">
                {user?.name || user?.login}
              </span>
              <ChevronDown className="hidden h-4 w-4 text-text-muted sm:block" />
            </span>
          }
          items={[
            { label: 'Sair', value: 'logout', icon: <LogOut className="h-4 w-4" />, danger: true },
          ]}
          onSelect={handleUserAction}
          align="right"
        />
      </div>
    </header>
  );
};
