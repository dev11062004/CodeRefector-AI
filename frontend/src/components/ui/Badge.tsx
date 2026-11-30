import React from 'react';
import { cn } from '../../lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'brand' | 'neutral' | 'secondary' | 'success' | 'warning' | 'danger' | 'purple' | 'outline';
  size?: 'sm' | 'md';
  dot?: boolean;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  dot = false,
  icon,
  className = '',
  ...props
}) => {
  const sizeClasses = {
    sm: 'text-[11px] px-2.5 py-0.5 gap-1 rounded-full font-medium',
    md: 'text-xs px-3 py-1 gap-1.5 rounded-full font-medium',
  };

  const variantClasses = {
    default: 'bg-primary text-primary-foreground border border-transparent',
    brand: 'bg-primary text-primary-foreground border border-transparent',
    secondary: 'bg-secondary text-secondary-foreground border border-border',
    neutral: 'bg-secondary text-secondary-foreground border border-border',
    success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25',
    warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25',
    danger: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/25',
    purple: 'bg-secondary text-foreground border border-border',
    outline: 'bg-transparent text-foreground border border-border',
  };

  const dotColorClasses = {
    default: 'bg-primary-foreground',
    brand: 'bg-primary-foreground',
    secondary: 'bg-neutral-500',
    neutral: 'bg-neutral-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    purple: 'bg-neutral-500',
    outline: 'bg-neutral-500',
  };

  return (
    <span
      className={cn('inline-flex items-center select-none whitespace-nowrap', sizeClasses[size], variantClasses[variant], className)}
      {...props}
    >
      {dot && (
        <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', dotColorClasses[variant])} />
      )}
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
