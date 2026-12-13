import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useContent } from '../lib/contentContext';
import { usePageSeo } from '../lib/seo';
import { Link } from '../lib/router';

export function CategoriesPage() {
  const { categories, articles } = useContent();

  usePageSeo(
    useMemo(
      () => ({
        title: `Categories — ${SITE_CONFIG.name}`,
        description: `Explore technical writing topics and categories across ${SITE_CONFIG.name}.`,
        canonicalPath: '/categories/',
        ogType: 'website',
      }),
      []
    )
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
      <header className="max-w-3xl">
        <p className="text-xs font-medium tracking-[0.16em] text-[#FF6B7F] uppercase">
          Topics
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Categories
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
          Browse all {categories.length} topic areas across {articles.length} published{' '}
          {articles.length === 1 ? 'article' : 'articles'}. Categories are managed directly through
          Pages CMS.
        </p>
      </header>

      <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.slug}
            to={`/categories/${category.slug}`}
            className="group noir-card flex flex-col justify-between rounded-2xl p-6"
          >
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-white transition-colors group-hover:text-white">
                  {category.name}
                </h2>
                <span className="shrink-0 text-xs font-medium text-[#FF6B7F] tabular-nums">
                  {category.count} {category.count === 1 ? 'article' : 'articles'}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                {category.description}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs font-medium text-zinc-300 group-hover:text-white">
              <span>Explore topic</span>
              <ArrowRight className="h-4 w-4 text-[#EF233C] transition-transform duration-200 group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
