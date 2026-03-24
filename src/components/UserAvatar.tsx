interface AvatarProps {
  src?: string | null;
  name?: string;
  userId?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-14 h-14',
  xl: 'w-24 h-24',
};

export default function UserAvatar({ src, name, userId, size = 'md', className = '' }: AvatarProps) {
  const fallback = src || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId || name || 'user'}`;

  return (
    <img
      src={fallback}
      alt={name || ''}
      className={`${sizeClasses[size]} rounded-full bg-muted object-cover ${className}`}
    />
  );
}
