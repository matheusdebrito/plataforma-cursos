import { Link, NavLink } from 'react-router-dom';
import { Home, Plus, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Avatar } from '../ui/Avatar';
import { clsx } from 'clsx';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user } = useAuth();

  const mainNav = [{ path: '/', label: 'Dashboard', icon: Home }];

  return (
    <div>
      {/* Overlay para mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 w-64 border-r border-border bg-bg-primary',
          'transform transition-transform duration-300 ease-in-out',
          'lg:relative lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Menu lateral"
      >
        <div className="flex h-full flex-col">
          {/* Header do Sidebar */}
          <div className="flex h-16 items-center justify-between border-b border-border px-4">
            <Link to="/" className="flex items-center gap-2" onClick={onClose}>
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
              <span className="text-lg font-bold text-text-primary">Plataforma</span>
            </Link>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-text-muted transition-colors hover:bg-bg-secondary hover:text-text-primary lg:hidden"
              aria-label="Fechar menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* User Info */}
          <div className="border-b border-border px-4 py-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar name={user?.name} size="md" />
                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-bg-primary bg-success" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-text-primary">
                  {user?.name || user?.login}
                </p>
                <p className="truncate text-xs text-text-muted">{user?.login}</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {/* Main Navigation */}
            <div>
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
                Principal
              </p>
              {mainNav.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      'rounded-lg',
                      isActive
                        ? 'bg-primary-light text-primary'
                        : 'text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
                    )
                  }
                >
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </div>

            {/* Courses Section */}
            <div>
              <p className="mb-2 mt-6 px-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
                Cursos
              </p>
              <Link
                to="/courses/new"
                onClick={onClose}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-secondary hover:text-text-primary"
              >
                <Plus className="h-5 w-5" />
                <span>Novo Curso</span>
              </Link>
            </div>
          </nav>
        </div>

        {/* Gradient para SVG do logo */}
        <svg style={{ position: 'absolute', width: 0, height: 0 }}>
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
          </defs>
        </svg>
      </aside>
    </div>
  );
};
