import { clsx } from 'clsx';

interface LessonProgressBarProps {
  progress: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  variant?: 'linear' | 'circular';
  color?: 'primary' | 'success' | 'warning';
  className?: string;
}

export const LessonProgressBar = ({
  progress,
  size = 'md',
  showLabel = true,
  variant = 'linear',
  color = 'primary',
  className,
}: LessonProgressBarProps) => {
  const sizeClasses = {
    sm: { linear: 'h-1.5', circular: 'w-12 h-12' },
    md: { linear: 'h-2', circular: 'w-16 h-16' },
    lg: { linear: 'h-3', circular: 'w-24 h-24' },
  };

  const colorClasses = {
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
  };

  const bgClasses = {
    primary: 'bg-primary-light',
    success: 'bg-success-light',
    warning: 'bg-warning-light',
  };

  if (variant === 'circular') {
    const radius = size === 'sm' ? 48 : size === 'md' ? 64 : 96;
    const strokeWidth = size === 'sm' ? 4 : size === 'md' ? 6 : 8;
    const circumference = 2 * Math.PI * (radius - strokeWidth);
    const offset = circumference * (1 - progress / 100);

    return (
      <div
        className={clsx('relative flex items-center justify-center', className)}
        style={{ width: radius, height: radius }}
      >
        <svg width={radius * 2} height={radius * 2} className="-rotate-90 transform">
          <circle
            cx={radius}
            cy={radius}
            r={radius - strokeWidth}
            fill="none"
            stroke={
              color === 'primary'
                ? 'var(--color-accent-light)'
                : color === 'success'
                  ? 'var(--color-success-light)'
                  : 'var(--color-warning-light)'
            }
            strokeWidth={strokeWidth}
          />
          <circle
            cx={radius}
            cy={radius}
            r={radius - strokeWidth}
            fill="none"
            stroke={
              color === 'primary'
                ? 'var(--color-accent)'
                : color === 'success'
                  ? 'var(--color-success)'
                  : 'var(--color-warning)'
            }
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        {showLabel && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold text-text-primary">{Math.round(progress)}%</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={clsx('w-full', className)}>
      <div
        className={clsx(
          'overflow-hidden rounded-full bg-bg-tertiary',
          sizeClasses[size].linear,
          className
        )}
      >
        <div
          className={clsx(
            'h-full rounded-full transition-all duration-500 ease-out',
            colorClasses[color]
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
      {showLabel && (
        <div className="mt-1 flex justify-between text-xs text-text-muted">
          <span>0%</span>
          <span>{Math.round(progress)}%</span>
          <span>100%</span>
        </div>
      )}
    </div>
  );
};

// Mini progress bar para listagem de aulas
export const MiniProgressBar = ({
  progress,
  color = 'primary',
  className,
}: {
  progress: number;
  color?: 'primary' | 'success' | 'warning';
  className?: string;
}) => (
  <div className={clsx('h-1.5 overflow-hidden rounded-full bg-bg-tertiary', className)}>
    <div
      className={clsx(
        'h-full rounded-full transition-all duration-300',
        color === 'primary' ? 'bg-primary' : color === 'success' ? 'bg-success' : 'bg-warning'
      )}
      style={{ width: `${progress}%` }}
    />
  </div>
);
