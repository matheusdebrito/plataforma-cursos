import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { clsx } from 'clsx';

interface LogoProps {
  to?: string;
  compact?: boolean;
  invert?: boolean;
  className?: string;
  onClick?: () => void;
}

export const Logo = ({
  to = '/',
  compact = false,
  invert = false,
  className,
  onClick,
}: LogoProps) => (
  <Link
    to={to}
    onClick={onClick}
    aria-label="Plataforma de Cursos — início"
    className={clsx('inline-flex items-center gap-2.5', className)}
  >
    <span
      className={clsx(
        'grid h-8 w-8 flex-none place-items-center rounded-[10px]',
        invert ? 'bg-white text-[#171717]' : 'bg-primary text-primary-text'
      )}
      aria-hidden="true"
    >
      <BookOpen className="h-[18px] w-[18px]" strokeWidth={2.1} />
    </span>
    {!compact && (
      <span
        className={clsx(
          'text-[19px] font-extrabold leading-none tracking-[-0.04em]',
          invert ? 'text-white' : 'text-text-primary'
        )}
      >
        Plataforma <span className="font-medium">de Cursos</span>
      </span>
    )}
  </Link>
);
