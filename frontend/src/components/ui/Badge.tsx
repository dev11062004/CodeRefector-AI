import React from 'react';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'brand' | 'neutral' | 'success' | 'warning' | 'danger' | 'purple' | 'outline';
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
    brand: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/25',
    neutral: 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700',
    success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25',
    warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25',
    danger: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/25',
    purple: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25',
    outline: 'bg-transparent text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700',
  };

  const dotColorClasses = {
    brand: 'bg-violet-500',
    neutral: 'bg-neutral-400',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    purple: 'bg-indigo-500',
    outline: 'bg-neutral-500',
  };

  return (
    <span
      className={twMerge('inline-flex items-center select-none', sizeClasses[size], variantClasses[variant], className)}
      {...props}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColorClasses[variant]}`}
        />
      )}
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
    </span>
  );
};
