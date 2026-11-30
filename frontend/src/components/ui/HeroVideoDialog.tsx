import React, { useEffect, useState } from 'react';
import { Play, X } from 'lucide-react';
import { cn } from '../../lib/utils';

interface HeroVideoDialogProps {
  previewContent?: React.ReactNode;
  modalContent?: React.ReactNode;
  videoSrc?: string;
  thumbnailSrc?: string;
  thumbnailAlt?: string;
  playLabel?: string;
  className?: string;
}

export const HeroVideoDialog: React.FC<HeroVideoDialogProps> = ({
  previewContent,
  modalContent,
  videoSrc,
  thumbnailSrc,
  thumbnailAlt = 'Interactive Platform Preview',
  playLabel = 'Open interactive platform preview',
  className,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  return (
    <div className={cn('relative', className)}>
      <div className="group relative rounded-xl border border-border bg-card shadow-lg overflow-hidden">
        {previewContent ? (
          <div className="transition-all duration-200 ease-out group-hover:brightness-[0.96] dark:group-hover:brightness-90">
            {previewContent}
          </div>
        ) : (
          <img
            src={thumbnailSrc}
            alt={thumbnailAlt}
            className="w-full rounded-xl object-cover transition-all duration-200 ease-out group-hover:brightness-[0.8]"
          />
        )}

        <button
          type="button"
          aria-label={playLabel}
          onClick={() => setIsOpen(true)}
          className="absolute inset-0 flex scale-[0.9] items-center justify-center rounded-xl transition-all duration-200 ease-out group-hover:scale-100 cursor-pointer bg-transparent"
        >
          <div className="bg-primary/10 flex size-24 sm:size-28 items-center justify-center rounded-full backdrop-blur-md">
            <div className="from-primary/30 to-primary relative flex size-16 sm:size-20 scale-100 items-center justify-center rounded-full bg-gradient-to-b shadow-md transition-all duration-200 ease-out group-hover:scale-[1.15]">
              <Play
                className="size-7 sm:size-8 fill-primary-foreground text-primary-foreground transition-transform duration-200 ease-out group-hover:scale-105 ml-0.5"
                style={{
                  filter: 'drop-shadow(0 4px 3px rgb(0 0 0 / 0.12))',
                }}
              />
            </div>
          </div>
        </button>
      </div>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[90vh] flex flex-col"
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setIsOpen(false)}
              className="self-end mb-3 rounded-full bg-neutral-900/80 dark:bg-neutral-100/90 p-2 text-white dark:text-black ring-1 ring-white/20 hover:opacity-85 transition-opacity cursor-pointer"
            >
              <X className="size-5" />
            </button>

            <div className="relative isolate w-full overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl">
              {modalContent ? (
                modalContent
              ) : (
                <div className="aspect-video w-full">
                  <iframe
                    src={videoSrc}
                    title={thumbnailAlt}
                    className="size-full rounded-2xl"
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
