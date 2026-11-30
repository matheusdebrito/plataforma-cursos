import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Play, ChevronRight } from 'lucide-react';
import { Badge } from '../ui';
import type { Course, DashboardSummary } from '../../types/course';

export function Cover({ url, className = '' }: { url?: string | null; className?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [url]);
  return (
    <div className={'flex items-center justify-center overflow-hidden bg-bg-tertiary ' + className}>
      {url && !failed ? (
        <img
          src={url}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <BookOpen size={32} className="text-primary" aria-hidden="true" />
      )}
    </div>
  );
}

export function ProgressLine({ value, label }: { value: number; label: string }) {
  const percent = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  return (
    <div>
      <div className="mb-2 flex justify-between gap-2 text-xs text-text-muted">
        <span>{label}</span>
        <span className="shrink-0 font-medium text-text-primary">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 overflow-hidden rounded-full bg-bg-tertiary"
      >
        <div className="h-full rounded-full bg-primary" style={{ width: percent + '%' }} />
      </div>
    </div>
  );
}

export function CourseCard({ course }: { course: Course }) {
  const progress = course.progress;
  const completed = progress?.completedLessons ?? 0;
  const percent = progress?.progressPercent ?? 0;
  const started = !!progress?.lastLesson || completed > 0;
  return (
    <Link
      to={
        started && percent < 100 && progress?.lastLesson
          ? `/courses/${course.id}/lessons/${progress.lastLesson.id}`
          : `/courses/${course.id}`
      }
      className="group block min-w-0 overflow-hidden rounded-xl border border-border bg-bg-secondary text-text-primary hover:border-primary"
    >
      <Cover url={course.thumbnailUrl} className="aspect-video w-full" />
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap gap-2">
          <Badge
            size="sm"
            variant={percent === 100 ? 'success' : started ? 'primary' : 'secondary'}
          >
            {percent === 100 ? 'Concluído' : started ? 'Em andamento' : 'Não iniciado'}
          </Badge>
          {!course.isOwner && (
            <Badge size="sm" variant="outline">
              Compartilhado
            </Badge>
          )}
        </div>
        <div>
          <h3 className="line-clamp-2 break-words text-base font-semibold leading-snug group-hover:text-primary">
            {course.title}
          </h3>
          {course.description && (
            <p className="mt-1 line-clamp-2 text-sm text-text-muted">{course.description}</p>
          )}
        </div>
        <ProgressLine value={percent} label={`${completed} de ${course.lessonsCount} aulas`} />
        <div className="flex items-center justify-between border-t border-border pt-3 text-sm font-medium text-primary">
          <span>{started && percent < 100 ? 'Continuar estudando' : 'Ver curso'}</span>
          <ChevronRight size={17} />
        </div>
      </div>
    </Link>
  );
}

export function ContinueCard({ course }: { course: DashboardSummary['continueCourses'][number] }) {
  const lastLesson = course.progress.lastLesson;
  if (!lastLesson) return null;
  return (
    <Link
      to={`/courses/${course.id}/lessons/${lastLesson.id}`}
      className="group flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-bg-secondary p-4 text-text-primary hover:border-primary sm:flex-row sm:items-center"
    >
      <Cover
        url={course.thumbnailUrl}
        className="aspect-video w-full rounded-lg sm:w-40 sm:shrink-0"
      />
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <h3 className="truncate text-base font-semibold">{course.title}</h3>
          <p className="mt-1 truncate text-sm text-text-muted">{lastLesson.title}</p>
        </div>
        <ProgressLine
          value={course.progress.progressPercent}
          label={`${course.progress.completedLessons} de ${course.progress.totalLessons} aulas`}
        />
      </div>
      <span className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-on group-hover:bg-primary-hover">
        <Play size={16} />
        Continuar
      </span>
    </Link>
  );
}
