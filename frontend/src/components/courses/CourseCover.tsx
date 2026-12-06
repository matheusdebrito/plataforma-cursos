import type { CSSProperties } from 'react';
import { BookOpen } from 'lucide-react';
import { clsx } from 'clsx';

interface CourseCoverProps {
  title: string;
  thumbnailUrl?: string | null;
  className?: string;
  tag?: string;
}

/**
 * Capa no padrão do layout de referência: bloco escuro com tag, título
 * curto e símbolo. Quando existe thumbnail real, ela é usada como fundo.
 */
export const CourseCover = ({
  title,
  thumbnailUrl,
  className,
  tag = 'Curso',
}: CourseCoverProps) => {
  const style = { '--cover': '#171717' } as CSSProperties;
  const words = title.split(/\s+/).filter(Boolean);
  const shortTitle = words[0] ?? title;

  return (
    <div className={clsx('cover', className)} style={style}>
      {thumbnailUrl && (
        <>
          <img
            src={thumbnailUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <span className="absolute inset-0 bg-black/40" aria-hidden="true" />
        </>
      )}
      <span className="cover-tag">{tag}</span>
      <div className="cover-title">{shortTitle}</div>
      <span className="cover-symbol">
        <BookOpen className="icon" strokeWidth={1.25} />
      </span>
    </div>
  );
};
