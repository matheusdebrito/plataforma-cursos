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
  if (pathname === '/meus-cursos') return 'Meus cursos';
  if (pathname === '/perfil') return 'Meu perfil';
  if (pathname === '/cursos') return 'Explorar cursos';
  if (pathname === '/ajuda') return 'Central de ajuda';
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

  return (
    <header className="appbar">
      <div className="appbar-title">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="icon-button mobile-toggle"
          aria-label="Abrir menu"
          aria-controls="app-sidebar"
          aria-expanded={sidebarOpen}
        >
          <Menu className="h-4 w-4" />
        </button>
        {getPageTitle(location.pathname)}
      </div>

      <div className="appbar-right">
        <ThemeToggle />

        <Dropdown
          trigger={
            <span className="person cursor-pointer">
              <span className="sr-only">Menu do usuário</span>
              <Avatar src={user?.avatarUrl} name={user?.name || user?.login} size="sm" />
              <small className="!text-[12px] !font-semibold !text-text-primary">
                {user?.name?.split(' ')[0] || user?.login}
              </small>
              <ChevronDown className="h-3.5 w-3.5 text-text-muted" />
            </span>
          }
          items={[
            { label: 'Sair', value: 'logout', icon: <LogOut className="h-4 w-4" />, danger: true },
          ]}
          onSelect={(value) => value === 'logout' && void logout()}
          align="right"
        />
      </div>
    </header>
  );
};
