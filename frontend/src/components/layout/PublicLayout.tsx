import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Footer } from './Footer';
import { Logo } from './Logo';
import { clsx } from 'clsx';

interface PublicLayoutProps {
  children: ReactNode;
  active?: 'inicio' | 'cursos' | 'ajuda';
}

export const PublicLayout = ({ children, active }: PublicLayoutProps) => {
  const { isAuthenticated } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    { to: '/', label: 'Início', key: 'inicio' as const },
    { to: '/cursos', label: 'Explorar cursos', key: 'cursos' as const },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a href="#main-content" className="skip">
        Ir para o conteúdo
      </a>

      <header className="topbar">
        <div className="wrap">
          <Logo />
          <nav className="top-nav" aria-label="Navegação principal">
            {links.map((link) => (
              <Link key={link.to} to={link.to} className={clsx(active === link.key && 'active')}>
                {link.label}
              </Link>
            ))}
            <Link to={isAuthenticated ? '/' : '/login'}>Área do aluno</Link>
          </nav>

          <div className="top-actions">
            {isAuthenticated ? (
              <Link to="/" className="btn secondary">
                Minha área
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn ghost">
                  Entrar
                </Link>
                <Link to="/register" className="btn primary">
                  Criar conta
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="icon-button mobile-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        <nav
          id="mobile-nav"
          className={clsx('mobile-nav', menuOpen && 'open')}
          aria-label="Menu móvel"
        >
          {links.map((link) => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link to={isAuthenticated ? '/' : '/login'} onClick={() => setMenuOpen(false)}>
            Área do aluno
          </Link>
          {!isAuthenticated && (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)}>
                Entrar
              </Link>
              <Link to="/register" onClick={() => setMenuOpen(false)}>
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </header>

      <main id="main-content" style={{ flex: 1 }} tabIndex={-1}>
        {children}
      </main>

      <Footer />
    </div>
  );
};
