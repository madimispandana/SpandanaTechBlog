import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Check, Share2 } from 'lucide-react';
import { useContent } from '../lib/contentContext';
import {
  getArticleBySlug,
  getRelatedArticles,
  resolveCategorySlug,
} from '../lib/articleHelpers';
import { formatDisplayDate } from '../lib/markdown';
import { buildArticleSeo, buildCanonicalUrl, usePageSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { ArticleCard } from '../components/ArticleCard';
import { ArticleCover } from '../components/ArticleCover';
import { NotFoundPage } from './NotFoundPage';

interface ArticlePageProps {
  slug: string;
}

export function ArticlePage({ slug }: ArticlePageProps) {
  const { articles, categories } = useContent();
  const article = useMemo(() => getArticleBySlug(slug, articles), [slug, articles]);
  const [copiedShare, setCopiedShare] = useState(false);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');
  const [readProgress, setReadProgress] = useState(0);
  const proseRef = useRef<HTMLDivElement>(null);

  const seoMeta = useMemo(
    () =>
      article
        ? buildArticleSeo(article)
        : {
            title: "Article Not Found — Spandana's Tech Journal",
            description: 'The requested article could not be found.',
            canonicalPath: `/blog/${slug}/`,
            ogType: 'website' as const,
          },
    [article, slug]
  );

  usePageSeo(seoMeta);

  // Reading progress indicator
  useEffect(() => {
    if (typeof window === 'undefined' || !article) return;

    const updateProgress = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, [article]);

  // Active TOC heading tracking
  useEffect(() => {
    if (typeof window === 'undefined' || !article || article.toc.length === 0) return;
    setActiveHeadingId(article.toc[0]?.id || '');

    const headingElements = article.toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (headingElements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveHeadingId(visible.target.id);
        }
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0 }
    );

    headingElements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [article]);

  // Wire copy-code buttons inside rendered Markdown HTML
  useEffect(() => {
    const container = proseRef.current;
    if (!container) return;

    const handleClick = async (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const btn = target?.closest<HTMLButtonElement>('.code-copy-btn');
      if (!btn) return;
      const encoded = btn.getAttribute('data-copy-code');
      if (!encoded) return;
      try {
        await navigator.clipboard.writeText(decodeURIComponent(encoded));
        btn.textContent = 'Copied';
        window.setTimeout(() => {
          btn.textContent = 'Copy';
        }, 1600);
      } catch {
        btn.textContent = 'Copy failed';
        window.setTimeout(() => {
          btn.textContent = 'Copy';
        }, 1600);
      }
    };

    container.addEventListener('click', handleClick);
    return () => container.removeEventListener('click', handleClick);
  }, [article?.slug]);

  if (!article) {
    return <NotFoundPage />;
  }

  const relatedArticles = getRelatedArticles(article, articles, 3);
  const showToc = article.toc.length >= 1;
  const minTocLevel = showToc ? Math.min(...article.toc.map((item) => item.level)) : 2;
  const getTocIndentClass = (level: number) => {
    const depth = Math.max(0, level - minTocLevel);
    if (depth === 0) return '';
    if (depth === 1) return 'pl-3.5';
    return 'pl-6';
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== 'undefined'
        ? window.location.href
        : buildCanonicalUrl(`/blog/${article.slug}/`);

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.excerpt,
          url: shareUrl,
        });
        return;
      } catch {
        // User dismissed native share sheet or unsupported; fall back to copy
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedShare(true);
        window.setTimeout(() => setCopiedShare(false), 2000);
      } catch {
        // Ignore clipboard errors in restricted environments
      }
    }
  };

  return (
    <>
      {/* Subtle top reading depth progress line */}
      <div
        aria-hidden="true"
        className="fixed top-0 right-0 left-0 z-50 h-[2px] bg-transparent pointer-events-none"
      >
        <div
          className="h-full origin-left bg-[#EF233C] transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${readProgress})` }}
        />
      </div>

      <article className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
        {/* Back navigation */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/articles"
            className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4 text-[#EF233C]" />
            <span>Back to All Articles</span>
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-[#EF233C]/50 hover:text-white"
          >
            {copiedShare ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#FF6B7F]" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-[#EF233C]" />
                <span>Share Article</span>
              </>
            )}
          </button>
        </div>

        {/* Article Header */}
        <header className="max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 tabular-nums">
            {article.categories.map((cat, idx) => (
              <React.Fragment key={cat}>
                {idx > 0 && (
                  <span aria-hidden="true" className="text-zinc-600">
                    /
                  </span>
                )}
                <Link
                  to={`/categories/${resolveCategorySlug(cat, categories)}`}
                  className="font-medium text-[#FF6B7F] transition-colors hover:text-white"
                >
                  {cat}
                </Link>
              </React.Fragment>
            ))}
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <time dateTime={article.date}>{formatDisplayDate(article.date)}</time>
            <span aria-hidden="true" className="text-zinc-600">
              ·
            </span>
            <span>{article.readingTimeMinutes} min read</span>
          </div>

          <h1
            className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]"
            style={{ textWrap: 'balance' }}
          >
            {article.title}
          </h1>

          <p className="mt-5 max-w-3xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            {article.excerpt}
          </p>
        </header>

        {/* Optional Cover Image */}
        {article.coverImage && (
          <div className="mt-9 overflow-hidden rounded-2xl border border-white/[0.08]">
            <ArticleCover
              src={article.coverImage}
              alt={article.coverAlt || article.title}
              title={article.title}
              category={article.categories[0]}
              priority
              className="aspect-[16/9] max-h-[500px] w-full"
            />
          </div>
        )}

        {/* Mobile Table of Contents */}
        {showToc && (
          <details className="mt-8 rounded-xl border border-white/[0.08] bg-[#0B0B0F] p-4 lg:hidden">
            <summary className="cursor-pointer font-display text-sm font-semibold text-white">
              On This Page
            </summary>
            <nav aria-label="Article table of contents" className="mt-3 space-y-2 border-t border-white/[0.06] pt-3">
              {article.toc.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`block text-xs leading-snug text-zinc-400 transition-colors hover:text-white ${getTocIndentClass(
                    item.level
                  )}`}
                >
                  {item.text}
                </a>
              ))}
            </nav>
          </details>
        )}

        {/* Article Body + Sticky Desktop Table of Contents */}
        <div
          className={`mt-10 border-t border-white/[0.08] pt-10 ${
            showToc ? 'grid gap-12 lg:grid-cols-[minmax(0,1fr)_250px] lg:items-start' : ''
          }`}
        >
          <div className="min-w-0 max-w-[72ch]">
            <div
              ref={proseRef}
              className="article-prose"
              dangerouslySetInnerHTML={{ __html: article.html }}
            />

            {/* Article Tags */}
            {article.tags.length > 0 && (
              <div className="mt-12 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/[0.08] pt-6 text-xs text-zinc-400">
                <span className="font-medium text-zinc-300">Topics:</span>
                {article.tags.map((tag, idx) => (
                  <React.Fragment key={tag}>
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-zinc-600">
                        ·
                      </span>
                    )}
                    <Link
                      to={`/articles?q=${encodeURIComponent(tag)}`}
                      className="text-zinc-400 transition-colors hover:text-[#FF6B7F]"
                    >
                      {tag}
                    </Link>
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* Bottom Article Actions */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-6">
              <Link
                to="/articles"
                className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-zinc-300 transition-colors hover:text-white"
              >
                <ArrowLeft className="h-4 w-4 text-[#EF233C]" />
                <span>Back to All Articles</span>
              </Link>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.03] px-4 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-[#EF233C]/50 hover:text-white"
              >
                {copiedShare ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#FF6B7F]" />
                    <span>Link copied to clipboard</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5 text-[#EF233C]" />
                    <span>Copy Article Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Sticky Table of Contents (Desktop) */}
          {showToc && (
            <aside className="hidden lg:block lg:sticky lg:top-24">
              <div className="rounded-2xl border border-white/[0.08] bg-[#09090D]/90 p-5">
                <h2 className="font-display text-xs font-semibold tracking-[0.14em] text-zinc-300 uppercase">
                  On This Page
                </h2>
                <nav aria-label="Table of contents" className="mt-4 space-y-2.5">
                  {article.toc.map((item) => {
                    const active = activeHeadingId === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={`block text-xs leading-relaxed transition-colors ${getTocIndentClass(
                          item.level
                        )} ${
                          active
                            ? 'font-medium text-[#FF6B7F]'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {item.text}
                      </a>
                    );
                  })}
                </nav>
              </div>
            </aside>
          )}
        </div>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section
            aria-labelledby="related-heading"
            className="mt-16 border-t border-white/[0.08] pt-14"
          >
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2
                  id="related-heading"
                  className="font-display text-2xl font-bold tracking-tight text-white"
                >
                  Related Articles
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Continue reading related notes from the journal.
                </p>
              </div>
              <Link
                to="/articles"
                className="text-sm font-medium text-[#FF6B7F] hover:text-white"
              >
                View all
              </Link>
            </div>

            <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedArticles.map((related) => (
                <ArticleCard key={related.slug} article={related} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
