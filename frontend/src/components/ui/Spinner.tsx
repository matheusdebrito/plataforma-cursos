import { clsx } from 'clsx';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'white' | 'current';
  className?: string;
  ariaLabel?: string;
}

export const Spinner = ({
  size = 'md',
  color = 'primary',
  className,
  ariaLabel = 'Carregando',
}: SpinnerProps) => {
  const sizeStyles = {
    sm: 'w-4 h-4 border-[2px]',
    md: 'w-6 h-6 border-[3px]',
    lg: 'w-8 h-8 border-[3px]',
    xl: 'w-12 h-12 border-[4px]',
  };

  const colorStyles = {
    primary: 'border-primary border-t-transparent',
    white: 'border-white border-t-transparent',
    current: 'border-current border-t-transparent',
  };

  return (
    <svg
      className={clsx('animate-spin', sizeStyles[size], colorStyles[color], className)}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={ariaLabel}
      role="status"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
        fill="none"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
};

// Spinner em linha (para botões)
export const InlineSpinner = ({
  size = 'sm',
  className,
}: {
  size?: 'sm' | 'md';
  className?: string;
}) => (
  <svg
    className={clsx('animate-spin', size === 'sm' ? 'h-4 w-4' : 'h-5 w-5', className)}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
      fill="none"
    />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

// Spinner de página cheia
export const PageSpinner = ({
  message = 'Carregando...',
  size = 'lg',
}: {
  message?: string;
  size?: 'md' | 'lg' | 'xl';
}) => (
  <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
    <Spinner size={size} color="primary" />
    <p className="text-sm text-text-muted">{message}</p>
  </div>
);

// Spinner para cards
export const CardSpinner = ({ height = '200px' }: { height?: string }) => (
  <div className="flex items-center justify-center" style={{ height }}>
    <div className="w-3/4 animate-pulse space-y-4">
      <div className="h-6 w-3/4 rounded bg-bg-tertiary"></div>
      <div className="h-4 w-1/2 rounded bg-bg-tertiary"></div>
      <div className="h-4 w-5/6 rounded bg-bg-tertiary"></div>
      <div className="h-4 w-1/3 rounded bg-bg-tertiary"></div>
    </div>
  </div>
);
