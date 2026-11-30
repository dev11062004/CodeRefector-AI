import React, { createContext, useContext, useState } from 'react';
import { Plus } from 'lucide-react';
import { cn } from '../../lib/utils';

interface AccordionContextValue {
  openItems: string[];
  toggleItem: (value: string) => void;
}

const AccordionContext = createContext<AccordionContextValue>({
  openItems: [],
  toggleItem: () => {},
});

const AccordionItemContext = createContext<string>('');

export const Accordion: React.FC<{
  defaultValue?: string[];
  className?: string;
  children: React.ReactNode;
}> = ({ defaultValue = [], className, children }) => {
  const [openItems, setOpenItems] = useState<string[]>(defaultValue);

  const toggleItem = (value: string) => {
    setOpenItems((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  return (
    <AccordionContext.Provider value={{ openItems, toggleItem }}>
      <div data-slot="accordion" className={cn('flex w-full flex-col divide-y divide-border', className)}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
};

export const AccordionItem: React.FC<{
  value: string;
  className?: string;
  children: React.ReactNode;
}> = ({ value, className, children }) => (
  <AccordionItemContext.Provider value={value}>
    <div data-slot="accordion-item" className={cn('border-border', className)}>
      {children}
    </div>
  </AccordionItemContext.Provider>
);

export const AccordionTrigger: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className, children }) => {
  const { openItems, toggleItem } = useContext(AccordionContext);
  const value = useContext(AccordionItemContext);
  const isOpen = openItems.includes(value);

  return (
    <button
      type="button"
      aria-expanded={isOpen}
      onClick={() => toggleItem(value)}
      data-slot="accordion-trigger"
      className={cn(
        'group/accordion-trigger relative flex w-full items-center justify-between gap-4 py-4 text-left text-sm sm:text-base font-medium text-foreground transition-all outline-none hover:opacity-85 cursor-pointer',
        className
      )}
    >
      {children}
      <Plus
        className={cn(
          'text-muted-foreground pointer-events-none ml-auto size-4 shrink-0 transition-transform duration-200',
          isOpen && 'rotate-45 text-foreground'
        )}
      />
    </button>
  );
};

export const AccordionContent: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className, children }) => {
  const { openItems } = useContext(AccordionContext);
  const value = useContext(AccordionItemContext);
  const isOpen = openItems.includes(value);

  if (!isOpen) return null;

  return (
    <div
      data-slot="accordion-content"
      className={cn('pb-4 text-sm text-muted-foreground leading-relaxed', className)}
    >
      {children}
    </div>
  );
};
