import React from 'react';
import { twMerge } from 'tailwind-merge';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | 'primary'
    | 'default'
    | 'secondary'
    | 'outline'
    | 'ghost'
    | 'danger'
    | 'destructive'
    | 'glow'
    | 'hero'
    | 'hero-outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'secondary',
  size = 'md',
  loading = false,
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const sizeClasses = {
    xs: 'px-2.5 py-1 text-xs gap-1.5 rounded-lg',
    sm: 'px-3 py-1.5 text-xs font-medium gap-1.5 rounded-lg',
    md: 'px-4 py-2 text-sm font-medium gap-2 rounded-lg',
    lg: 'px-6 py-2.5 text-sm font-medium gap-2 rounded-full',
  };

  const variantClasses = {
    primary:
      'bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm active:translate-y-px',
    default:
      'bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm active:translate-y-px',
    glow:
      'bg-primary text-primary-foreground hover:bg-primary/90 shadow-md active:translate-y-px',
    secondary:
      'bg-secondary text-secondary-foreground hover:bg-neutral-200 dark:hover:bg-neutral-700 border border-border active:translate-y-px',
    outline:
      'bg-background text-foreground hover:bg-muted border border-border active:translate-y-px',
    ghost:
      'bg-transparent hover:bg-muted text-muted-foreground hover:text-foreground active:translate-y-px',
    danger:
      'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 active:translate-y-px',
    destructive:
      'bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 active:translate-y-px',
    hero:
      'bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm active:translate-y-px',
    'hero-outline':
      'bg-background text-foreground hover:bg-muted border border-border shadow-sm active:translate-y-px',
  };

  return (
    <button
      type={props.type || 'button'}
      className={twMerge(
        'inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 select-none disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin flex-shrink-0" />
      ) : (
        icon && <span className="flex-shrink-0">{icon}</span>
      )}
      {children && <span>{children}</span>}
    </button>
  );
};
