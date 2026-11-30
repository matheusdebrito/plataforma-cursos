import { clsx } from 'clsx';
import { Check, Clock, Play, ChevronRight } from 'lucide-react';
import { formatDuration, formatRelativeTime } from '../../utils';

interface LessonListItemProps {
  lesson: any;
  isCurrent: boolean;
  onClick: () => void;
  progress?: {
    completed: boolean;
    watchedSeconds: number;
    completedAt: string | null;
  };
}

export const LessonListItem = ({ lesson, isCurrent, onClick, progress }: LessonListItemProps) => {
  const isCompleted = progress?.completed;
  const watchedPercent =
    progress && lesson.durationSeconds
      ? Math.round((progress.watchedSeconds / lesson.durationSeconds) * 100)
      : 0;

  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex w-full items-center gap-4 rounded-lg p-4 text-left transition-all',
        isCurrent ? 'bg-primary/10 border border-primary' : 'bg-bg-secondary hover:bg-bg-tertiary'
      )}
    >
      {/* Status */}
      <div
        className={clsx(
          'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full',
          'border-2 transition-colors',
          isCompleted
            ? 'border-success bg-success text-white'
            : watchedPercent > 0
              ? 'border-warning text-warning'
              : 'border-border text-text-muted'
        )}
      >
        {isCompleted ? (
          <Check className="h-5 w-5" />
        ) : watchedPercent > 0 ? (
          <span className="text-xs font-medium">{watchedPercent}%</span>
        ) : (
          <span className="text-lg font-light">{lesson.orderIndex + 1}</span>
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <h4 className="truncate font-medium text-text-primary">{lesson.title}</h4>
        <div className="mt-1 flex items-center gap-2 text-sm text-text-muted">
          {lesson.durationSeconds && (
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {formatDuration(lesson.durationSeconds)}
            </span>
          )}
          {progress?.watchedSeconds && (
            <span className="flex items-center gap-1 text-warning">
              <Play className="h-4 w-4" />
              {formatDuration(progress.watchedSeconds)} assistido
            </span>
          )}
        </div>

        {/* Mini progress bar */}
        {!isCompleted && watchedPercent > 0 && (
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg-tertiary">
            <div
              className="h-full rounded-full bg-warning transition-all duration-300"
              style={{ width: `${watchedPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Chevron */}
      <ChevronRight className="h-5 w-5 flex-shrink-0 text-text-muted" />
    </button>
  );
};

// Versão compacta para sidebar
export const CompactLessonItem = ({
  lesson,
  isCurrent,
  onClick,
  progress,
  index,
}: {
  lesson: any;
  isCurrent: boolean;
  onClick: () => void;
  progress?: any;
  index: number;
}) => {
  const isCompleted = progress?.completed;
  const watchedPercent =
    progress && lesson.durationSeconds
      ? Math.round((progress.watchedSeconds / lesson.durationSeconds) * 100)
      : 0;

  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors',
        isCurrent ? 'bg-primary/10 border border-primary' : 'hover:bg-bg-tertiary'
      )}
    >
      <div
        className={clsx(
          'flex h-8 w-8 items-center justify-center rounded-full border-2',
          'flex-shrink-0 text-sm font-medium',
          isCompleted
            ? 'border-success bg-success text-white'
            : watchedPercent > 0
              ? 'border-warning text-warning'
              : 'border-border text-text-muted'
        )}
      >
        {isCompleted ? (
          <Check className="h-4 w-4" />
        ) : watchedPercent > 0 ? (
          <span className="text-xs font-medium">{watchedPercent}%</span>
        ) : (
          <span className="text-sm font-light">{index + 1}</span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-text-primary">{lesson.title}</p>
        <p className="text-xs text-text-muted">
          {lesson.durationSeconds ? formatDuration(lesson.durationSeconds) : ''}
        </p>
      </div>

      {isCompleted && <Check className="h-4 w-4 text-success" />}
    </button>
  );
};
