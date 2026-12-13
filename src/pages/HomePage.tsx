import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useContent } from '../lib/contentContext';
import { getArticlesByCategory, resolveCategorySlug } from '../lib/articleHelpers';
import { buildHomeSeo, usePageSeo } from '../lib/seo';
import { formatDisplayDate } from '../lib/markdown';
import { Link } from '../lib/router';
import { ArticleCard } from '../components/ArticleCard';
import { ArticleCover } from '../components/ArticleCover';
import { CategoryFilterBar } from '../components/CategoryFilterBar';

export function HomePage() {
  const { articles, featuredArticles, categories } = useContent();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const seo = useMemo(() => buildHomeSeo(), []);
  usePageSeo(seo);

  const filteredArticles = useMemo(
    () => getArticlesByCategory(selectedCategory, articles),
    [selectedCategory, articles]
  );

  const isFiltered = selectedCategory !== 'All';
  const activeCategoryObj = categories.find(
    (c) => c.name.toLowerCase() === selectedCategory.toLowerCase()
  );

  const leadFeatured = featuredArticles[0];
  const secondaryFeatured = featuredArticles.slice(1, 3);
  const latestArticles = articles.slice(0, 6);

  const scrollToArticles = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById('browse-articles');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      {/* Hero Section */}
      <section className="relative pt-14 pb-16 sm:pt-22 sm:pb-24 lg:pt-28 lg:pb-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="animate-fade-in-up text-xs font-medium tracking-[0.18em] text-[#FF6B7F] uppercase">
            {SITE_CONFIG.name}
          </p>

          <h1
            className="animate-fade-in-up animate-delay-100 mt-5 font-display text-4xl font-extrabold tracking-tight sm:text-6xl lg:text-[4.25rem] lg:leading-[1.06]"
            style={{ textWrap: 'balance' }}
          >
            <span className="noir-heading-gradient">Learning. Building. </span>
            <span className="noir-accent-gradient">Sharing.</span>
          </h1>

          <p className="animate-fade-in-up animate-delay-200 mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            {SITE_CONFIG.heroSubtitle}
          </p>

          <div className="animate-fade-in-up animate-delay-300 mt-9 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#browse-articles"
              onClick={scrollToArticles}
              className="noir-primary-cta inline-flex min-h-[46px] items-center gap-2.5 rounded-full px-7 py-3 text-sm font-semibold text-white"
            >
              <span>Explore Articles</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <Link
              to="/articles"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.03] px-6 py-3 text-sm font-medium text-zinc-200 transition-colors hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
            >
              <span>Browse Archive</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Category Browsing Section */}
      <section
        id="browse-articles"
        aria-labelledby="browse-categories-heading"
        className="scroll-mt-24 border-t border-white/[0.08] py-12 sm:py-14"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="browse-categories-heading"
              className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Browse by Category
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              Filter journal entries by topic, or view all published articles.
            </p>
          </div>

          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 transition-colors hover:text-[#FF6B7F]"
          >
            <span>All categories</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6">
          <CategoryFilterBar
            categories={categories}
            totalCount={articles.length}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        </div>

        {/* Filtered View when a specific category is selected */}
        {isFiltered && (
          <div className="mt-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  {selectedCategory}
                  <span className="ml-2 text-sm font-normal text-zinc-400 tabular-nums">
                    ({filteredArticles.length}{' '}
                    {filteredArticles.length === 1 ? 'article' : 'articles'})
                  </span>
                </h3>
                {activeCategoryObj?.description && (
                  <p className="mt-1 text-sm text-zinc-400">
                    {activeCategoryObj.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-4 text-sm">
                <Link
                  to={`/categories/${resolveCategorySlug(selectedCategory, categories)}`}
                  className="font-medium text-[#FF6B7F] hover:text-white"
                >
                  Open category page
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className="cursor-pointer font-medium text-zinc-400 hover:text-white"
                >
                  Show all
                </button>
              </div>
            </div>

            {filteredArticles.length === 0 ? (
              <div className="rounded-2xl border border-white/[0.08] bg-[#0B0B0F] px-6 py-12 text-center">
                <p className="font-display text-lg font-semibold text-white">
                  No articles published under {selectedCategory} yet
                </p>
                <p className="mt-2 text-sm text-zinc-400">
                  New notes added to this category via Pages CMS will appear here automatically.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className="mt-5 cursor-pointer rounded-lg border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-xs font-medium text-white hover:border-[#EF233C]/50"
                >
                  View all articles
                </button>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredArticles.map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Featured & Latest Sections (shown when viewing "All") */}
      {!isFiltered && (
        <>
          {/* Featured Articles */}
          {featuredArticles.length > 0 && (
            <section
              aria-labelledby="featured-heading"
              className="border-t border-white/[0.08] py-14 sm:py-16"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2
                    id="featured-heading"
                    className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                  >
                    Featured Articles
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-400">
                    Highlighted engineering deep dives and architecture notes.
                  </p>
                </div>
              </div>

              {/* Lead Featured Card */}
              {leadFeatured && (
                <article className="group noir-card mt-8 overflow-hidden rounded-2xl">
                  <Link
                    to={`/blog/${leadFeatured.slug}`}
                    className="grid items-stretch lg:grid-cols-12"
                    aria-label={`Read featured article: ${leadFeatured.title}`}
                  >
                    {leadFeatured.coverImage && (
                      <div className="lg:col-span-7">
                        <ArticleCover
                          src={leadFeatured.coverImage}
                          alt={leadFeatured.coverAlt || leadFeatured.title}
                          title={leadFeatured.title}
                          category={leadFeatured.categories[0]}
                          priority
                          className="aspect-[16/9] w-full lg:aspect-auto lg:h-full"
                        />
                      </div>
                    )}

                    <div
                      className={`flex flex-col justify-between p-6 sm:p-8 lg:p-9 ${
                        leadFeatured.coverImage ? 'lg:col-span-5' : 'lg:col-span-12'
                      }`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 tabular-nums">
                          <span className="font-medium text-[#FF6B7F]">
                            {leadFeatured.categories[0]}
                          </span>
                          {leadFeatured.categories.slice(1, 2).map((cat) => (
                            <React.Fragment key={cat}>
                              <span aria-hidden="true" className="text-zinc-600">/</span>
                              <span>{cat}</span>
                            </React.Fragment>
                          ))}
                          <span aria-hidden="true" className="text-zinc-600">·</span>
                          <time dateTime={leadFeatured.date}>
                            {formatDisplayDate(leadFeatured.date)}
                          </time>
                          <span aria-hidden="true" className="text-zinc-600">·</span>
                          <span>{leadFeatured.readingTimeMinutes} min read</span>
                        </div>

                        <h3
                          className="mt-4 font-display text-2xl font-bold leading-snug tracking-tight text-white sm:text-3xl"
                          style={{ textWrap: 'balance' }}
                        >
                          {leadFeatured.title}
                        </h3>

                        <p className="mt-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
                          {leadFeatured.excerpt}
                        </p>
                      </div>

                      <div className="mt-8 flex items-center justify-between border-t border-white/[0.07] pt-5 text-sm font-medium text-white">
                        <span>Read Article</span>
                        <ArrowRight className="h-4 w-4 text-[#EF233C] transition-transform duration-200 group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                </article>
              )}

              {/* Secondary Featured Cards */}
              {secondaryFeatured.length > 0 && (
                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  {secondaryFeatured.map((article) => (
                    <ArticleCard key={article.slug} article={article} featured />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Latest Articles */}
          <section
            id="latest-articles"
            aria-labelledby="latest-heading"
            className="border-t border-white/[0.08] py-14 sm:py-16"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2
                  id="latest-heading"
                  className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                >
                  Latest Articles
                </h2>
                <p className="mt-1.5 text-sm text-zinc-400">
                  Recent posts from the journal, ordered newest first.
                </p>
              </div>

              <Link
                to="/articles"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FF6B7F] transition-colors hover:text-white"
              >
                <span>View All Articles</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latestArticles.map((article) => (
                <ArticleCard key={article.slug} article={article} />
              ))}
            </div>
          </section>
        </>
      )}

      {/* Compact About Section */}
      <section
        aria-labelledby="about-preview-heading"
        className="border-t border-white/[0.08] pt-14 sm:pt-16"
      >
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#121218] via-[#0B0B0F] to-black p-7 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#EF233C]/12 blur-3xl"
          />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.16em] text-[#FF6B7F] uppercase">
                About the Author
              </p>
              <h2
                id="about-preview-heading"
                className="mt-2 font-display text-2xl font-bold tracking-tight text-white"
              >
                Behind the Journal
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {SITE_CONFIG.authorBioShort}
              </p>
            </div>

            <div className="shrink-0">
              <Link
                to="/about"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#EF233C]/60 hover:bg-[#EF233C]/12"
              >
                <span>About Page</span>
                <ArrowRight className="h-4 w-4 text-[#EF233C]" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
