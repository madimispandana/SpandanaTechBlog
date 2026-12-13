import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useContent } from '../lib/contentContext';
import { getCategoryBySlug, searchArticles } from '../lib/articleHelpers';
import { usePageSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { ArticleCard } from '../components/ArticleCard';
import { NotFoundPage } from './NotFoundPage';

interface CategoryDetailPageProps {
  slug: string;
}

export function CategoryDetailPage({ slug }: CategoryDetailPageProps) {
  const { articles, categories } = useContent();
  const [query, setQuery] = useState('');

  const category = useMemo(() => getCategoryBySlug(slug, categories), [slug, categories]);

  usePageSeo(
    useMemo(
      () => ({
        title: category
          ? `${category.name} Articles — ${SITE_CONFIG.name}`
          : `Category Not Found — ${SITE_CONFIG.name}`,
        description: category
          ? category.description
          : `Browse technical articles by category on ${SITE_CONFIG.name}.`,
        canonicalPath: category ? `/categories/${category.slug}/` : '/categories/',
        ogType: 'website',
      }),
      [category]
    )
  );

  if (!category) {
    return <NotFoundPage />;
  }

  const matchingArticles = searchArticles(query, category.name, articles);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
      <Link
        to="/categories"
        className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-[#EF233C]" />
        <span>All Categories</span>
      </Link>

      <header className="mt-5 max-w-3xl">
        <p className="text-xs font-medium tracking-[0.16em] text-[#FF6B7F] uppercase tabular-nums">
          Category · {category.count} {category.count === 1 ? 'Article' : 'Articles'}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          {category.name}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
          {category.description}
        </p>
      </header>

      {/* Search within category + Switch categories */}
      <div className="mt-8 flex flex-col gap-5 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search within ${category.name}...`}
            aria-label={`Search articles in ${category.name}`}
            className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#0B0B0F] pr-4 pl-10 text-sm text-white placeholder-zinc-500 focus:border-[#EF233C]/65 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((item) => {
            const active = item.slug === category.slug;
            return (
              <Link
                key={item.slug}
                to={`/categories/${item.slug}`}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'border-[#EF233C]/70 bg-[#EF233C]/15 text-white'
                    : 'border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-white'
                }`}
              >
                <span>{item.name}</span>
                <span className="tabular-nums opacity-70">{item.count}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <section className="mt-9">
        {matchingArticles.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0B0F] px-6 py-14 text-center">
            <h2 className="font-display text-lg font-semibold text-white">
              {query.trim()
                ? `No matching articles in ${category.name}`
                : `No articles published in ${category.name} yet`}
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              {query.trim()
                ? 'Try clearing your search term or browsing all articles.'
                : 'When you publish an article assigned to this category in Pages CMS, it will automatically appear here.'}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="cursor-pointer rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-2 text-xs font-medium text-white hover:border-[#EF233C]/50"
                >
                  Clear search
                </button>
              )}
              <Link
                to="/articles"
                className="rounded-full border border-[#EF233C]/60 bg-[#EF233C]/15 px-5 py-2 text-xs font-medium text-white hover:bg-[#EF233C]/25"
              >
                Browse all articles
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {matchingArticles.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
