import React, { createContext, useContext } from 'react';
import { cn } from '../../lib/utils';

interface ToggleGroupContextValue {
  value: string;
  onChange: (val: string) => void;
}

const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  value: '',
  onChange: () => {},
});

export const ToggleGroup: React.FC<{
  value: string;
  onValueChange: (val: string) => void;
  className?: string;
  children: React.ReactNode;
}> = ({ value, onValueChange, className, children }) => {
  return (
    <ToggleGroupContext.Provider value={{ value, onChange: onValueChange }}>
      <div
        role="tablist"
        data-slot="toggle-group"
        className={cn(
          'inline-flex items-center gap-1 bg-secondary text-secondary-foreground border border-border/60 rounded-full p-1 max-w-full overflow-x-auto',
          className
        )}
      >
        {children}
      </div>
    </ToggleGroupContext.Provider>
  );
};

export const ToggleGroupItem: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    value: string;
  }
> = ({ value, className, children, onClick, ...props }) => {
  const ctx = useContext(ToggleGroupContext);
  const active = ctx.value === value;

  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      data-state={active ? 'on' : 'off'}
      onClick={(e) => {
        ctx.onChange(value);
        onClick?.(e);
      }}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer border',
        active
          ? 'bg-background text-foreground border-border shadow-sm'
          : 'border-transparent text-muted-foreground hover:text-foreground',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
