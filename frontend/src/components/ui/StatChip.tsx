import React from 'react';

export interface StatChipProps {
  label: string;
  value: number | string;
  variant?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
  icon?: React.ReactNode;
}

export const StatChip: React.FC<StatChipProps> = ({
  label,
  value,
  variant = 'neutral',
  icon,
}) => {
  const variantStyles = {
    neutral: 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700',
    brand: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25',
    success: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25',
    warning: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
    danger: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25',
  };

  const valueStyles = {
    neutral: 'text-neutral-900 dark:text-white font-semibold',
    brand: 'text-violet-700 dark:text-violet-300 font-bold',
    success: 'text-emerald-700 dark:text-emerald-400 font-bold',
    warning: 'text-amber-700 dark:text-amber-300 font-bold',
    danger: 'text-rose-700 dark:text-rose-400 font-bold',
  };

  return (
    <div
      className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-xs font-mono select-none ${variantStyles[variant]}`}
    >
      {icon && <span className="text-neutral-500 dark:text-neutral-400 flex-shrink-0">{icon}</span>}
      <span className="text-neutral-500 dark:text-neutral-400 text-[11px] uppercase tracking-wider font-sans">
        {label}
      </span>
      <span className={valueStyles[variant]}>{value}</span>
    </div>
  );
};
