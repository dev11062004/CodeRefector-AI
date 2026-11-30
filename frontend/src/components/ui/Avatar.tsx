import React from 'react';
import { cn } from '../../lib/utils';

export const Avatar: React.FC<React.HTMLAttributes<HTMLDivElement> & { size?: 'default' | 'sm' | 'lg' }> = ({
  className,
  size = 'default',
  ...props
}) => {
  const sizeClass = size === 'sm' ? 'size-6' : size === 'lg' ? 'size-10' : 'size-8';
  return (
    <div
      data-slot="avatar"
      className={cn(
        'relative flex shrink-0 overflow-hidden rounded-full select-none border border-border bg-muted items-center justify-center',
        sizeClass,
        className
      )}
      {...props}
    />
  );
};

export const AvatarImage: React.FC<React.ImgHTMLAttributes<HTMLImageElement>> = ({
  className,
  alt = '',
  ...props
}) => {
  const [errored, setErrored] = React.useState(false);
  if (errored || !props.src) return null;
  return (
    <img
      data-slot="avatar-image"
      alt={alt}
      onError={() => setErrored(true)}
      className={cn('aspect-square size-full rounded-full object-cover', className)}
      {...props}
    />
  );
};

export const AvatarFallback: React.FC<React.HTMLAttributes<HTMLSpanElement>> = ({
  className,
  ...props
}) => (
  <span
    data-slot="avatar-fallback"
    className={cn('flex size-full items-center justify-center rounded-full bg-muted text-sm font-medium text-muted-foreground', className)}
    {...props}
  />
);
