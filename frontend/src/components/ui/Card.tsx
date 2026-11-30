import React from 'react';
import { cn } from '../../lib/utils';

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
    flat: 'bg-card text-card-foreground border border-border',
    default: 'bg-card text-card-foreground border border-border ring-1 ring-black/[0.03] dark:ring-white/[0.06] shadow-sm',
    elevated: 'bg-card text-card-foreground border border-border shadow-lg ring-1 ring-black/[0.05] dark:ring-white/[0.08]',
    glass: 'bg-card/80 text-card-foreground backdrop-blur-md border border-border shadow-sm',
  };

  const interactiveClasses = interactive
    ? 'hover:shadow-md hover:border-neutral-400 dark:hover:border-neutral-600 transition-all duration-200 cursor-pointer'
    : '';

  const glowClasses = {
    none: '',
    sky: 'hover:border-neutral-400 dark:hover:border-neutral-600',
    violet: 'hover:border-neutral-400 dark:hover:border-neutral-600',
    indigo: 'hover:border-neutral-400 dark:hover:border-neutral-600',
    rose: 'hover:border-rose-400 dark:hover:border-rose-600',
  };

  return (
    <div
      data-slot="card"
      className={cn(
        'rounded-xl overflow-hidden',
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

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div data-slot="card-header" className={cn('flex flex-col gap-1.5 p-6', className)} {...props} />
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, ...props }) => (
  <h3 data-slot="card-title" className={cn('text-base font-semibold leading-snug text-foreground', className)} {...props} />
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ className, ...props }) => (
  <p data-slot="card-description" className={cn('text-sm text-muted-foreground', className)} {...props} />
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div data-slot="card-content" className={cn('p-6 pt-0', className)} {...props} />
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div data-slot="card-footer" className={cn('flex items-center border-t border-border bg-muted/40 p-4', className)} {...props} />
);
