import { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, Compass, Home, LogOut, Plus, UserRound } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Avatar } from '../ui/Avatar';
import { Logo } from './Logo';
import { clsx } from 'clsx';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navClass = ({ isActive }: { isActive: boolean }) => clsx(isActive && 'active');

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
      <div className={clsx('overlay', isOpen && 'open')} onClick={onClose} aria-hidden="true" />

      <aside
        id="app-sidebar"
        className={clsx('sidebar', isOpen && 'open')}
        aria-label="Menu principal"
      >
        <Logo short onClick={onClose} />

        <div className="side-label">Aprendizado</div>
        <nav className="side-links" aria-label="Navegação da plataforma">
          <NavLink to="/" end onClick={onClose} className={navClass}>
            <Home className="icon" />
            <span>Visão geral</span>
          </NavLink>
          <NavLink to="/meus-cursos" onClick={onClose} className={navClass}>
            <BookOpen className="icon" />
            <span>Meus cursos</span>
          </NavLink>
          <NavLink to="/cursos" onClick={onClose} className={navClass}>
            <Compass className="icon" />
            <span>Explorar cursos</span>
          </NavLink>
          <NavLink to="/courses/new" onClick={onClose} className={navClass}>
            <Plus className="icon" />
            <span>Novo curso</span>
          </NavLink>
          <NavLink to="/perfil" onClick={onClose} className={navClass}>
            <UserRound className="icon" />
            <span>Meu perfil</span>
          </NavLink>
        </nav>

        <div className="side-label" style={{ marginTop: 24 }}>
          Outros
        </div>
        <nav className="side-links" aria-label="Outros links">
          <NavLink to="/ajuda" onClick={onClose} className={navClass}>
            <Compass className="icon" />
            <span>Central de ajuda</span>
          </NavLink>
        </nav>

        <div className="side-bottom">
          <button type="button" onClick={handleLogout} className="btn ghost block">
            <LogOut className="icon" />
            Sair
          </button>
          <div className="person">
            <Avatar name={user?.name || user?.login} size="md" />
            <div className="min-w-0">
              <strong className="block truncate text-[13px] text-text-primary">
                {user?.name || user?.login}
              </strong>
              <small className="block truncate">{user?.login}</small>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
