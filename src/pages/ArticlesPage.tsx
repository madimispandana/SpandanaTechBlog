import React, { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useContent } from '../lib/contentContext';
import { searchArticles } from '../lib/articleHelpers';
import { useRouter } from '../lib/router';
import { usePageSeo } from '../lib/seo';
import { ArticleCard } from '../components/ArticleCard';
import { CategoryFilterBar } from '../components/CategoryFilterBar';

export function ArticlesPage() {
  const { articles, categories } = useContent();
  const { search } = useRouter();

  const initialParams = useMemo(() => new URLSearchParams(search), [search]);
  const [query, setQuery] = useState(() => initialParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    () => initialParams.get('category') || 'All'
  );

  useEffect(() => {
    const params = new URLSearchParams(search);
    const qParam = params.get('q');
    const catParam = params.get('category');
    if (qParam !== null) setQuery(qParam);
    if (catParam !== null) setSelectedCategory(catParam || 'All');
  }, [search]);

  usePageSeo(
    useMemo(
      () => ({
        title: `All Articles — ${SITE_CONFIG.name}`,
        description: `Browse and search all technical articles published on ${SITE_CONFIG.name}.`,
        canonicalPath: '/articles/',
        ogType: 'website',
      }),
      []
    )
  );

  const filtered = useMemo(
    () => searchArticles(query, selectedCategory, articles),
    [query, selectedCategory, articles]
  );

  const hasFilters = Boolean(query.trim() || selectedCategory !== 'All');

  return (
    <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
      <header className="max-w-3xl">
        <p className="text-xs font-medium tracking-[0.16em] text-[#FF6B7F] uppercase">
          Archive
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          All Articles
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
          Search across titles, introductions, categories, and tags, or narrow by topic below.
        </p>
      </header>

      {/* Search & Category Controls */}
      <section aria-label="Search and filter articles" className="mt-9 space-y-5">
        <div className="relative max-w-xl">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles by title, excerpt, category, or tag..."
            aria-label="Search articles"
            className="h-12 w-full rounded-xl border border-white/[0.1] bg-[#0B0B0F] pr-11 pl-11 text-sm text-white placeholder-zinc-500 transition-colors focus:border-[#EF233C]/65 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="absolute top-1/2 right-3 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.06] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <CategoryFilterBar
          categories={categories}
          totalCount={articles.length}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4 text-xs text-zinc-400">
          <p className="tabular-nums">
            Showing <span className="font-medium text-white">{filtered.length}</span> of{' '}
            <span className="font-medium text-white">{articles.length}</span> published{' '}
            {articles.length === 1 ? 'article' : 'articles'}
            {selectedCategory !== 'All' && (
              <>
                {' '}
                in <span className="text-[#FF6B7F]">{selectedCategory}</span>
              </>
            )}
            {query.trim() && (
              <>
                {' '}
                matching &ldquo;<span className="text-white">{query.trim()}</span>&rdquo;
              </>
            )}
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
              }}
              className="cursor-pointer font-medium text-[#FF6B7F] hover:text-white"
            >
              Reset all filters
            </button>
          )}
        </div>
      </section>

      {/* Results Grid */}
      <section className="mt-8">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0B0F] px-6 py-16 text-center">
            <h2 className="font-display text-xl font-bold text-white">
              No articles match your current filter
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
              Try a broader search term or switch back to &ldquo;All&rdquo; categories to view every
              published post in the journal.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
              }}
              className="mt-6 cursor-pointer rounded-full border border-[#EF233C]/60 bg-[#EF233C]/15 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#EF233C]/25"
            >
              Clear Search & Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
