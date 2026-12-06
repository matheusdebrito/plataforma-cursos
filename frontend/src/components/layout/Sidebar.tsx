import { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, LogOut, Plus, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Avatar } from '../ui/Avatar';
import { Logo } from './Logo';
import { clsx } from 'clsx';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItemStyles = ({ isActive }: { isActive: boolean }) =>
  clsx(
    'flex items-center gap-3 rounded-md px-2.5 py-2.5 text-sm font-semibold transition-colors',
    isActive
      ? 'bg-primary text-primary-text'
      : 'text-text-secondary hover:bg-bg-primary hover:text-text-primary'
  );

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-[var(--z-sidebar)] bg-[#171717]/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        id="app-sidebar"
        className={clsx(
          'fixed inset-y-0 left-0 z-[calc(var(--z-sidebar)+1)] flex w-[250px] flex-col border-r border-border bg-bg-secondary',
          'transition-transform duration-200 ease-in-out lg:w-[var(--sidebar-width)] lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Menu principal"
      >
        <div className="flex h-[69px] items-center justify-between border-b border-border px-4 lg:px-5">
          <Logo onClick={onClose} />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 text-text-muted transition-colors hover:bg-bg-primary hover:text-text-primary lg:hidden"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Navegação da plataforma">
          <p className="px-2.5 pb-2 text-[10px] font-extrabold uppercase tracking-[0.1em] text-text-muted">
            Aprendizado
          </p>
          <div className="grid gap-1">
            <NavLink to="/" end onClick={onClose} className={navItemStyles}>
              <Home className="h-[19px] w-[19px] flex-none" />
              <span>Visão geral</span>
            </NavLink>
            <NavLink to="/courses/new" onClick={onClose} className={navItemStyles}>
              <Plus className="h-[19px] w-[19px] flex-none" />
              <span>Novo curso</span>
            </NavLink>
          </div>
        </nav>

        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2.5 px-1.5 py-2">
            <Avatar name={user?.name || user?.login} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-text-primary">
                {user?.name || user?.login}
              </p>
              <p className="truncate text-xs text-text-muted">{user?.login}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex w-full items-center gap-3 rounded-md px-2.5 py-2.5 text-sm font-semibold text-text-secondary transition-colors hover:bg-bg-primary hover:text-text-primary"
          >
            <LogOut className="h-[19px] w-[19px]" />
            Sair
          </button>
        </div>
      </aside>
    </>
  );
};
