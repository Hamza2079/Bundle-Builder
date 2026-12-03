import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

export function Badge({ children, size = 'sm', className = '' }: BadgeProps) {
  const sizeClass =
    size === 'sm' ? 'text-[10px] px-2 py-1' : 'text-[11px] px-2.5 py-[5px]';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-brand text-white font-bold leading-none whitespace-nowrap ${sizeClass} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
