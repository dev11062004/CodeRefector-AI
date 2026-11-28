import React from 'react';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: 'flat' | 'default' | 'elevated' | 'glass';
  interactive?: boolean;
  glow?: 'none' | 'sky' | 'violet' | 'indigo' | 'rose';
}

export const Card: React.FC<CardProps> = ({
  children,
  elevation = 'default',
  interactive = false,
  glow = 'none',
  className = '',
  ...props
}) => {
  const elevationClasses = {
    flat: 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800',
    default: 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm',
    elevated: 'bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 shadow-md',
    glass: 'bg-white/80 dark:bg-neutral-900/75 backdrop-blur-md border border-neutral-200 dark:border-neutral-800 shadow-sm',
  };

  const interactiveClasses = interactive
    ? 'hover:shadow-md hover:border-violet-300 dark:hover:border-violet-700 transition-all duration-200 cursor-pointer'
    : '';

  const glowClasses = {
    none: '',
    sky: 'hover:border-violet-300 dark:hover:border-violet-700',
    violet: 'hover:border-violet-400 dark:hover:border-violet-600',
    indigo: 'hover:border-indigo-400 dark:hover:border-indigo-600',
    rose: 'hover:border-rose-400 dark:hover:border-rose-600',
  };

  return (
    <div
      className={twMerge(
        'rounded-2xl overflow-hidden',
        elevationClasses[elevation],
        interactiveClasses,
        glowClasses[glow],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
