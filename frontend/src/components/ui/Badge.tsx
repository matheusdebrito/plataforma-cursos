import { clsx } from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  className?: string;
  onClick?: () => void;
}

export const Badge = ({
  children,
  variant = 'primary',
  size = 'md',
  dot = false,
  className,
  onClick,
}: BadgeProps) => {
  const variantStyles = {
    primary: 'bg-primary-light text-text-primary border-transparent',
    secondary: 'bg-bg-tertiary text-text-secondary border-transparent',
    success: 'bg-success-light text-success-text border-transparent',
    warning: 'bg-warning-light text-warning-text border-transparent',
    error: 'bg-error-light text-error-text border-transparent',
    outline: 'bg-transparent text-text-secondary border-border',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  const dotStyles = {
    primary: 'bg-primary',
    secondary: 'bg-text-muted',
    success: 'bg-success',
    warning: 'bg-warning',
    error: 'bg-error',
    outline: 'bg-text-muted',
  };

  const dotSizeStyles = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  const Component = onClick ? 'button' : 'span';

  return (
    <Component
      onClick={onClick}
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-sm font-bold uppercase tracking-[0.02em]',
        'border transition-colors duration-fast',
        'focus:outline-none focus:ring-2 focus:ring-offset-2',
        variantStyles[variant],
        sizeStyles[size],
        onClick && 'cursor-pointer hover:opacity-80 focus:ring-2 focus:ring-offset-2',
        onClick && 'focus:ring-primary focus:ring-offset-bg-primary',
        className
      )}
      disabled={!onClick ? undefined : false}
    >
      {dot && <span className={clsx('rounded-full', dotSizeStyles[size], dotStyles[variant])} />}
      {children}
    </Component>
  );
};

// Badge de status específico para cursos/aulas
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
    completed: {
      label: 'Concluído',
      variant: 'success' as const,
      icon: '✓',
    },
    'in-progress': {
      label: 'Em progresso',
      variant: 'warning' as const,
      icon: '▶',
    },
    'not-started': {
      label: 'Não iniciado',
      variant: 'secondary' as const,
      icon: '○',
    },
    locked: {
      label: 'Bloqueado',
      variant: 'error' as const,
      icon: '🔒',
    },
  };

  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} size={size}>
      {showIcon && <span className="flex-shrink-0">{config.icon}</span>}
      {config.label}
    </Badge>
  );
};

// Badge numérico (para contadores)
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
}) => {
  const displayCount = count > max ? `${max}+` : count.toString();

  return (
    <Badge variant={variant} size={size}>
      {displayCount}
    </Badge>
  );
};
