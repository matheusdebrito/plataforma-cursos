import { clsx } from 'clsx';

const sizeClasses = {
  xs: 'xs',
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  xl: 'xl',
} as const;

interface AvatarProps {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
  className?: string;
}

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
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className={clsx('relative inline-flex', className)}>
      {src ? (
        <img
          src={src}
          alt={alt || name || 'Avatar'}
          className={clsx(
            'object-cover',
            sizeClasses[size],
            shape === 'circle' ? 'rounded-full' : 'rounded-lg',
            'avatar'
          )}
          style={{ objectFit: 'cover' }}
        />
      ) : (
        <div className={clsx('avatar', sizeClasses[size])}>{initials}</div>
      )}
      {status && (
        <span
          className={clsx(
            'absolute bottom-0 right-0 rounded-full border-2 border-bg-secondary',
            statusStyles[status],
            statusSizeStyles[size]
          )}
        />
      )}
    </div>
  );
};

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
      {visibleAvatars.map((avatar, index) => (
        <Avatar
          key={index}
          src={avatar.src}
          name={avatar.name}
          alt={avatar.alt}
          size={size}
          className="ring-2 ring-bg-secondary"
        />
      ))}
      {remainingCount > 0 && (
        <div className={clsx('avatar', sizeClasses[size], 'border-2 border-bg-secondary')}>
          +{remainingCount}
        </div>
      )}
    </div>
  );
};
