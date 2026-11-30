import React from 'react';
import { cn } from '../../lib/utils';

export interface StatChipProps {
  label: string;
  value: string | number;
  variant?: 'neutral' | 'success' | 'warning' | 'danger' | 'brand' | 'purple';
  icon?: React.ReactNode;
  className?: string;
}

export const StatChip: React.FC<StatChipProps> = ({
  label,
  value,
  variant = 'neutral',
  icon,
  className = '',
}) => {
  const variantStyles = {
    neutral: 'bg-secondary border-border text-foreground',
    brand: 'bg-secondary border-border text-foreground',
    success: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300',
    warning: 'bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-300',
    danger: 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300',
    purple: 'bg-secondary border-border text-foreground',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium',
        variantStyles[variant],
        className
      )}
    >
      {icon && <span className="flex-shrink-0 opacity-80">{icon}</span>}
      <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">{label}</span>
      <span className="font-mono font-bold tracking-tight">{value}</span>
    </div>
  );
};
