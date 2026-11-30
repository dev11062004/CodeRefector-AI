import React from 'react';
import { cn } from '../../lib/utils';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'line' | 'circle' | 'card' | 'text';
  width?: string | number;
  height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'line',
  width,
  height,
  className = '',
  style,
  ...props
}) => {
  const baseClass = 'animate-pulse bg-muted';

  const variantClasses = {
    line: 'h-4 rounded-md',
    text: 'h-3 rounded',
    circle: 'rounded-full',
    card: 'rounded-xl border border-border bg-muted/50',
  };

  const inlineStyle: React.CSSProperties = {
    width: width !== undefined ? (typeof width === 'number' ? `${width}px` : width) : undefined,
    height: height !== undefined ? (typeof height === 'number' ? `${height}px` : height) : undefined,
    ...style,
  };

  return (
    <div
      className={cn(baseClass, variantClasses[variant], className)}
      style={inlineStyle}
      {...props}
    />
  );
};
