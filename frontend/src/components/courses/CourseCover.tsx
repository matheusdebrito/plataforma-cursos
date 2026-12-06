import { BookOpen } from 'lucide-react';
import { clsx } from 'clsx';

interface CourseCoverProps {
  title: string;
  thumbnailUrl?: string | null;
  className?: string;
  compact?: boolean;
}

/**
 * Capa do curso: usa a thumbnail real quando existe; caso contrário,
 * gera uma capa neutra (preto) com o título, sem dados fictícios.
 */
export const CourseCover = ({
  title,
  thumbnailUrl,
  className,
  compact = false,
}: CourseCoverProps) => {
  if (thumbnailUrl) {
    return (
      <div className={clsx('relative overflow-hidden bg-bg-tertiary', className)}>
        <img src={thumbnailUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
      </div>
    );
  }

  return (
    <div
      className={clsx('relative overflow-hidden bg-[#171717] text-white', className)}
      aria-hidden="true"
    >
      <span className="pointer-events-none absolute -right-6 -top-10 h-44 w-44 rotate-[35deg] rounded-[42px] border border-white/15" />
      <span className="pointer-events-none absolute -top-2 right-2 h-28 w-28 rotate-[35deg] rounded-[30px] border border-white/10" />
      {!compact && (
        <div className="relative flex h-full flex-col justify-between p-4">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
            Curso
          </span>
          <p className="line-clamp-2 max-w-[72%] text-xl font-extrabold leading-[1.1] tracking-[-0.04em] text-white">
            {title}
          </p>
        </div>
      )}
      <BookOpen
        className={clsx(
          'absolute text-white/70',
          compact ? 'bottom-3 right-3 h-9 w-9' : 'bottom-3 right-4 h-14 w-14'
        )}
        strokeWidth={1.2}
        aria-hidden="true"
      />
    </div>
  );
};
