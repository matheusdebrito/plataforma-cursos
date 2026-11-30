import { BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      to="/"
      className="flex min-w-0 items-center gap-3 text-text-primary"
      aria-label="Minha Biblioteca, início"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
        <BookOpen size={22} aria-hidden="true" />
      </span>
      {!compact && (
        <span className="truncate text-base font-semibold tracking-tight">Minha Biblioteca</span>
      )}
    </Link>
  );
}
