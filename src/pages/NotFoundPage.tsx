import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { usePageSeo } from '../lib/seo';
import { Link } from '../lib/router';

export function NotFoundPage() {
  usePageSeo(
    useMemo(
      () => ({
        title: `Page Not Found — ${SITE_CONFIG.name}`,
        description: 'The requested page could not be found.',
        canonicalPath: '/',
        ogType: 'website',
      }),
      []
    )
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6 sm:py-32">
      <p className="font-mono text-sm font-medium text-[#FF6B7F]">404</p>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
        Page Not Found
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
        The article or page you are looking for may have been moved or renamed.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="noir-primary-cta inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white"
        >
          <span>Back to Home</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          to="/articles"
          className="inline-flex min-h-[44px] items-center rounded-full border border-white/[0.12] bg-white/[0.03] px-6 py-2.5 text-sm font-medium text-zinc-200 hover:border-white/25 hover:text-white"
        >
          Browse Articles
        </Link>
      </div>
    </div>
  );
}
