import { Link } from 'react-router-dom';
import { Play, Clock, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';
import { formatRelativeTime } from '../../utils';

interface ContinueWatchingProps {
  courses: Array<{
    id: string;
    title: string;
    thumbnailUrl?: string;
    progressPercent: number;
    lastLesson: { id: string; title: string } | null;
    lastWatchedAt: string;
  }>;
}

export const ContinueWatching = ({ courses }: ContinueWatchingProps) => {
  const filtered = courses
    .filter((c) => c.progressPercent > 0 && c.progressPercent < 100)
    .sort((a, b) => new Date(b.lastWatchedAt).getTime() - new Date(a.lastWatchedAt).getTime())
    .slice(0, 4);

  if (filtered.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-text-primary">
          <Play className="h-6 w-6 text-primary" />
          Continue Assistindo
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((course) => (
          <Link
            key={course.id}
            to={`/courses/${course.id}/lessons/${course.lastLesson?.id}`}
            className="hover:border-primary/50 group overflow-hidden rounded-xl border border-border bg-bg-secondary transition-all"
          >
            {course.thumbnailUrl && (
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={course.thumbnailUrl}
                  alt={course.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <svg className="h-12 w-12 text-white/90" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
                <div className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
                  {course.lastLesson?.title}
                </div>
              </div>
            )}
            <div className="p-4">
              <h3 className="truncate font-medium text-text-primary transition-colors group-hover:text-primary">
                {course.title}
              </h3>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-bg-tertiary">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${course.progressPercent}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-text-muted">
                {course.progressPercent}% concluído • {formatRelativeTime(course.lastWatchedAt)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
