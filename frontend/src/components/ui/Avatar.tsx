import { clsx } from 'clsx';

// ==========================================
// Shared Constants (defined once, used by both Avatar and AvatarGroup)
// ==========================================
const sizeStyles = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
};

const shapeStyles = {
  circle: 'rounded-full',
  square: 'rounded-lg',
};

const statusStyles = {
  online: 'bg-success',
  offline: 'bg-border',
  busy: 'bg-error',
  away: 'bg-warning',
};

const statusSizeStyles = {
  xs: 'w-1.5 h-1.5',
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
  xl: 'w-4 h-4',
};

// Gera cor neutra para fallback do avatar (identidade preto/branco)
const getColorFromName = (_str: string) => 'var(--color-bg-tertiary)';

// ==========================================
// Avatar Component
// ==========================================
interface AvatarProps {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
  className?: string;
}

export const Avatar = ({
  src,
  alt,
  name,
  size = 'md',
  shape = 'circle',
  status,
  className,
}: AvatarProps) => {
  const initials = name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const bgColor = getColorFromName(name ?? '');
  const textColor = 'var(--color-text-primary)';

  return (
    <div className={clsx('relative inline-flex', className)}>
      {src ? (
        <img
          src={src}
          alt={alt || name || 'Avatar'}
          className={clsx('object-cover', sizeStyles[size], shapeStyles[shape])}
        />
      ) : (
        <div
          className={clsx(
            'flex select-none items-center justify-center font-semibold',
            sizeStyles[size],
            shapeStyles[shape]
          )}
          style={{ backgroundColor: bgColor, color: textColor }}
        >
          {initials}
        </div>
      )}
      {status && (
        <span
          className={clsx(
            'absolute bottom-0 right-0 border-2 border-bg-primary',
            'rounded-full',
            statusStyles[status],
            statusSizeStyles[size]
          )}
        />
      )}
    </div>
  );
};

// ==========================================
// AvatarGroup Component (para mostrar múltiplos avatares sobrepostos)
// ==========================================
interface AvatarGroupProps {
  avatars: Array<{ src?: string; name?: string; alt?: string }>;
  max?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const AvatarGroup = ({ avatars, max = 5, size = 'md', className }: AvatarGroupProps) => {
  const visibleAvatars = avatars.slice(0, max);
  const remainingCount = avatars.length - max;

  return (
    <div className={clsx('flex -space-x-2', className)}>
      {visibleAvatars.map((avatar, index) => {
        return (
          <Avatar
            key={index}
            src={avatar.src}
            name={avatar.name}
            alt={avatar.alt}
            size={size}
            className="ring-2 ring-bg-primary"
          />
        );
      })}
      {remainingCount > 0 && (
        <div
          className={clsx(
            'flex items-center justify-center font-medium',
            'border-2 border-bg-primary',
            sizeStyles[size],
            shapeStyles.circle,
            'bg-bg-tertiary text-text-muted'
          )}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  );
};
