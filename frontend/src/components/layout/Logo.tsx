import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { clsx } from 'clsx';

interface LogoProps {
  to?: string;
  short?: boolean;
  invert?: boolean;
  className?: string;
  onClick?: () => void;
}

export const Logo = ({
  to = '/',
  short = false,
  invert = false,
  className,
  onClick,
}: LogoProps) => (
  <Link
    to={to}
    onClick={onClick}
    aria-label="Plataforma de Cursos — início"
    className={clsx('logo', className)}
    style={invert ? { color: '#fff' } : undefined}
  >
    <span
      className="logo-mark"
      style={invert ? { background: '#fff', color: '#171717' } : undefined}
    >
      <BookOpen className="icon" strokeWidth={2} />
    </span>
    <span>
      {short ? (
        'Plataforma'
      ) : (
        <>
          Plataforma <span className="font-medium">de Cursos</span>
        </>
      )}
    </span>
  </Link>
);
