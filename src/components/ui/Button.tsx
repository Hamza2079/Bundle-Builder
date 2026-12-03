import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'solid' | 'outline' | 'link';
  fullWidth?: boolean;
  children: ReactNode;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  solid:
    'bg-brand text-white hover:bg-brand-hover rounded-lg min-h-11 px-6 text-[15px] font-semibold border border-transparent',
  outline:
    'bg-white text-brand border-[1.5px] border-brand hover:bg-panel rounded-lg min-h-9 px-5 text-[13px] font-semibold',
  link: 'bg-transparent border-0 text-ink-muted hover:text-ink underline underline-offset-2 text-xs font-medium py-1 px-2 min-h-8',
};

export function Button({
  variant = 'solid',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses[variant]} ${fullWidth ? 'w-full' : ''} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
