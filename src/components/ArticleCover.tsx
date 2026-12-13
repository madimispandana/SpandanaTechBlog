import React, { useState } from 'react';
import { withBase } from '../config/site';
import { useRouter } from '../lib/router';

interface ArticleCoverProps {
  src?: string;
  alt: string;
  title: string;
  category?: string;
  className?: string;
  priority?: boolean;
}

export function ArticleCover({
  src,
  alt,
  title,
  category,
  className = '',
  priority = false,
}: ArticleCoverProps) {
  const { basePath } = useRouter();
  const [failed, setFailed] = useState(false);

  const resolvedSrc = src ? withBase(src, basePath) : undefined;
  const showImage = Boolean(resolvedSrc && !failed);

  return (
    <div
      className={`relative overflow-hidden bg-[#0A0A0E] ${className}`}
    >
      {showImage ? (
        <>
          <img
            src={resolvedSrc}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"
          />
        </>
      ) : (
        <div
          aria-hidden="true"
          className="relative flex h-full w-full flex-col justify-end p-6"
          style={{
            background:
              'radial-gradient(80% 70% at 80% 15%, rgba(239, 35, 60, 0.22) 0%, rgba(16, 16, 22, 0.96) 65%, #07070A 100%)',
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <div className="relative z-10">
            {category && (
              <span className="block text-xs font-medium tracking-wide text-[#FF6B7F]">
                {category}
              </span>
            )}
            <p className="mt-1 line-clamp-2 font-display text-base font-semibold text-zinc-200">
              {title}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
