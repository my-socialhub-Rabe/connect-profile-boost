import { Circle } from 'lucide-react';

interface StatusDotProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = { sm: 8, md: 10, lg: 12 };

export default function StatusDot({ status, size = 'md', className = '' }: StatusDotProps) {
  const color = status === 'online'
    ? 'text-success'
    : status === 'away'
    ? 'text-warning'
    : status === 'busy'
    ? 'text-destructive'
    : 'text-muted-foreground/30';

  return (
    <Circle
      size={sizeMap[size]}
      className={`fill-current ${color} ${className}`}
    />
  );
}
