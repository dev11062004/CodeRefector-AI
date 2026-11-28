import React from 'react';
import { Clock, RefreshCw, CheckCircle2, AlertOctagon, GitPullRequest, GitMerge } from 'lucide-react';

export interface PRStatusBadgeProps {
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'open' | 'closed' | 'merged' | string;
  className?: string;
  size?: 'sm' | 'md';
}

export const PRStatusBadge: React.FC<PRStatusBadgeProps> = ({
  status,
  className = '',
  size = 'sm',
}) => {
  const norm = (status || 'pending').toLowerCase();

  const sizeClasses = {
    sm: 'text-[11px] px-2.5 py-0.5 gap-1 rounded-full',
    md: 'text-xs px-3 py-1 gap-1.5 rounded-full',
  };

  const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5';

  switch (norm) {
    case 'merged':
      return (
        <span
          className={`inline-flex items-center font-medium bg-violet-500/10 text-violet-700 dark:text-violet-300 border border-violet-500/30 ${sizeClasses[size]} ${className}`}
        >
          <GitMerge className={`${iconSize} text-violet-600 dark:text-violet-400`} />
          Merged
        </span>
      );
    case 'in_progress':
      return (
        <span
          className={`inline-flex items-center font-medium bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 animate-pulse ${sizeClasses[size]} ${className}`}
        >
          <RefreshCw className={`${iconSize} animate-spin text-indigo-600 dark:text-indigo-400`} />
          Reviewing
        </span>
      );
    case 'completed':
      return (
        <span
          className={`inline-flex items-center font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 ${sizeClasses[size]} ${className}`}
        >
          <CheckCircle2 className={`${iconSize} text-emerald-600 dark:text-emerald-400`} />
          Reviewed
        </span>
      );
    case 'failed':
      return (
        <span
          className={`inline-flex items-center font-medium bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/30 ${sizeClasses[size]} ${className}`}
        >
          <AlertOctagon className={`${iconSize} text-rose-600 dark:text-rose-400`} />
          Failed
        </span>
      );
    case 'closed':
      return (
        <span
          className={`inline-flex items-center font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700 ${sizeClasses[size]} ${className}`}
        >
          <AlertOctagon className={`${iconSize} text-neutral-500`} />
          Closed
        </span>
      );
    case 'open':
      return (
        <span
          className={`inline-flex items-center font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 ${sizeClasses[size]} ${className}`}
        >
          <GitPullRequest className={`${iconSize} text-emerald-600 dark:text-emerald-400`} />
          Open
        </span>
      );
    case 'pending':
    default:
      return (
        <span
          className={`inline-flex items-center font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 border border-neutral-200 dark:border-neutral-700 ${sizeClasses[size]} ${className}`}
        >
          <Clock className={`${iconSize} text-neutral-500`} />
          Pending
        </span>
      );
  }
};
