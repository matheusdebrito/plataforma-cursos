import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  className?: string;
  onClick?: () => void;
}

const variantClass: Record<NonNullable<BadgeProps['variant']>, string> = {
  primary: '',
  secondary: 'gray',
  success: 'green',
  warning: 'amber',
  error: 'red',
  outline: 'outline',
};

const dotClass: Record<NonNullable<BadgeProps['variant']>, string> = {
  primary: 'bg-primary',
  secondary: 'bg-text-muted',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  outline: 'bg-text-muted',
};

export const Badge = ({
  children,
  variant = 'primary',
  size = 'md',
  dot = false,
  className,
  onClick,
}: BadgeProps) => {
  const Component = onClick ? 'button' : 'span';

  return (
    <Component
      onClick={onClick}
      className={clsx(
        'pill',
        variantClass[variant],
        size === 'lg' && 'lg',
        onClick && 'cursor-pointer',
        className
      )}
      {...(onClick ? { type: 'button' as const } : {})}
    >
      {dot && <span className={clsx('h-1.5 w-1.5 rounded-full', dotClass[variant])} />}
      {children}
    </Component>
  );
};

export const StatusBadge = ({
  status,
  size = 'md',
  showIcon = true,
}: {
  status: 'completed' | 'in-progress' | 'not-started' | 'locked';
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}) => {
  const statusConfig = {
    completed: { label: 'Concluído', variant: 'success' as const, icon: '✓' },
    'in-progress': { label: 'Em progresso', variant: 'warning' as const, icon: '▶' },
    'not-started': { label: 'Não iniciado', variant: 'secondary' as const, icon: '○' },
    locked: { label: 'Bloqueado', variant: 'error' as const, icon: '🔒' },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} size={size}>
      {showIcon && <span className="flex-shrink-0">{config.icon}</span>}
      {config.label}
    </Badge>
  );
};

export const CountBadge = ({
  count,
  max = 99,
  variant = 'primary',
  size = 'sm',
}: {
  count: number;
  max?: number;
  variant?: 'primary' | 'secondary' | 'error';
  size?: 'sm' | 'md';
}) => (
  <Badge variant={variant} size={size}>
    {count > max ? `${max}+` : count.toString()}
  </Badge>
);
