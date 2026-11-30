import { clsx } from 'clsx';

interface CourseProgressRingProps {
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  className?: string;
}

export const CourseProgressRing = ({
  progressPercent,
  completedLessons,
  totalLessons,
  size = 80,
  strokeWidth = 6,
  showLabel = true,
  className,
}: CourseProgressRingProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progressPercent / 100);

  const getProgressColor = () => {
    if (progressPercent === 100) return 'var(--color-success)';
    if (progressPercent >= 50) return 'var(--color-accent)';
    return 'var(--color-warning)';
  };

  return (
    <div
      className={clsx('relative flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size * 2} height={size * 2} className="-rotate-90 transform">
        <circle
          cx={size}
          cy={size}
          r={radius}
          fill="none"
          stroke="var(--color-bg-tertiary)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size}
          cy={size}
          r={radius}
          fill="none"
          stroke={getProgressColor()}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-text-primary">{progressPercent}%</span>
          <span className="text-xs text-text-muted">
            {completedLessons}/{totalLessons} aulas
          </span>
        </div>
      )}
    </div>
  );
};

// Versão simplificada para cards pequenos
export const MiniProgressRing = ({
  progressPercent,
  size = 40,
  strokeWidth = 4,
  className,
}: {
  progressPercent: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progressPercent / 100);

  const getColor = () => {
    if (progressPercent === 100) return 'var(--color-success)';
    if (progressPercent >= 50) return 'var(--color-accent)';
    return 'var(--color-warning)';
  };

  return (
    <div
      className={clsx('relative flex items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size * 2} height={size * 2} className="-rotate-90 transform">
        <circle
          cx={size}
          cy={size}
          r={radius}
          fill="none"
          stroke="var(--color-bg-tertiary)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size}
          cy={size}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-text-primary">
        {Math.round(progressPercent)}%
      </span>
    </div>
  );
};
