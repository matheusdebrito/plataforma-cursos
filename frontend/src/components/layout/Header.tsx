import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, LogOut, ChevronDown, Home, Plus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { Avatar, Dropdown } from '../ui';
import { clsx } from 'clsx';

export const Header = () => {
  const { user, logout } = useAuth();
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: <Home className="h-5 w-5" /> },
    { path: '/courses/new', label: 'Novo Curso', icon: <Plus className="h-5 w-5" /> },
  ];

  const userMenuItems = [
    { label: 'Sair', value: 'logout', icon: <LogOut className="h-4 w-4" />, danger: true },
  ];

  const handleUserAction = (value: string) => {
    switch (value) {
      case 'logout':
        logout();
        break;
    }
  };

  return (
    <header className="bg-bg-primary/95 sticky top-0 z-40 border-b border-border backdrop-blur-sm">
      {/* Mobile Menu Button */}
      <div className="flex items-center justify-between px-4 py-3 lg:hidden">
        <Link to="/" className="flex items-center gap-2">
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
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="rounded-lg bg-bg-secondary p-2 text-text-primary transition-colors hover:bg-bg-tertiary"
            aria-label={resolvedTheme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          >
            {resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg bg-bg-secondary p-2 text-text-primary transition-colors hover:bg-bg-tertiary"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-border lg:hidden">
          <nav className="space-y-2 px-4 py-3">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={clsx(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  location.pathname === item.path
                    ? 'bg-primary-light text-primary'
                    : 'text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
                )}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}

      {/* Desktop Header */}
      <div className="hidden lg:flex lg:items-center lg:justify-between lg:px-6 lg:py-3">
        {/* Logo & Nav */}
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2">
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

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={clsx(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  location.pathname === item.path
                    ? 'bg-primary-light text-primary'
                    : 'text-text-secondary hover:bg-bg-secondary hover:text-text-primary'
                )}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-lg bg-bg-secondary p-2 text-text-primary transition-colors hover:bg-bg-tertiary"
            aria-label={resolvedTheme === 'dark' ? 'Modo claro' : 'Modo escuro'}
          >
            {resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {/* User Menu */}
          <Dropdown
            trigger={
              <div className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-1.5 transition-colors hover:bg-bg-secondary">
                <Avatar src={user?.avatarUrl} name={user?.name} size="sm" />
                <div className="hidden text-left sm:block">
                  <p className="text-sm font-medium text-text-primary">
                    {user?.name || user?.login}
                  </p>
                  <p className="text-xs text-text-muted">{user?.login}</p>
                </div>
                <ChevronDown className="h-4 w-4 text-text-muted" />
              </div>
            }
            items={userMenuItems}
            onSelect={handleUserAction}
            align="right"
          />
        </div>
      </div>
    </header>
  );
};
