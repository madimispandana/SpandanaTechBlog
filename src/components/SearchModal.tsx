import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useContent } from '../lib/contentContext';
import { searchArticles } from '../lib/articleHelpers';
import { formatDisplayDate } from '../lib/markdown';
import { useRouter } from '../lib/router';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const { articles, categories } = useContent();
  const { navigate } = useRouter();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const results = useMemo(
    () => searchArticles(query, selectedCategory, articles),
    [query, selectedCategory, articles]
  );

  if (!isOpen) return null;

  const openArticle = (slug: string) => {
    onClose();
    navigate(`/blog/${slug}`);
  };

  const openFullResults = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (selectedCategory !== 'All') params.set('category', selectedCategory);
    const qs = params.toString();
    onClose();
    navigate(qs ? `/articles?${qs}` : '/articles');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search articles"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-16 sm:pt-24 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0B0B0F] shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-5">
          <Search className="h-4 w-4 shrink-0 text-[#EF233C]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results.length > 0) {
                openArticle(results[0].slug);
              }
            }}
            placeholder="Search by title, excerpt, category, or tag..."
            className="w-full bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none"
            aria-label="Search articles by title, excerpt, category, or tag"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-md px-2 py-1 text-xs text-zinc-400 hover:bg-white/[0.06] hover:text-white"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] text-zinc-400 transition-colors hover:border-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick category filter row */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/[0.06] px-4 py-2.5 sm:px-5">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === 'All'
                ? 'bg-[#EF233C]/20 text-white'
                : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
            }`}
          >
            All ({articles.length})
          </button>
          {categories
            .filter((c) => c.count > 0)
            .map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selectedCategory === cat.name
                    ? 'bg-[#EF233C]/20 text-white'
                    : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'
                }`}
              >
                {cat.name} ({cat.count})
              </button>
            ))}
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-3 sm:p-4">
          {results.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <p className="font-display text-base font-semibold text-white">
                No matching articles found
              </p>
              <p className="mt-1.5 text-sm text-zinc-400">
                Try another keyword, or reset the category filter to browse all articles.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-4 cursor-pointer rounded-lg border border-white/[0.12] bg-white/[0.04] px-4 py-2 text-xs font-medium text-white hover:border-[#EF233C]/50"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="space-y-1.5">
              {results.map((article) => (
                <li key={article.slug}>
                  <button
                    type="button"
                    onClick={() => openArticle(article.slug)}
                    className="group flex w-full cursor-pointer items-start justify-between gap-4 rounded-xl border border-transparent p-3.5 text-left transition-colors hover:border-white/[0.09] hover:bg-white/[0.03]"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-400 tabular-nums">
                        <span className="font-medium text-[#FF6B7F]">
                          {article.categories[0]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDisplayDate(article.date)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.readingTimeMinutes} min read</span>
                      </div>
                      <p className="mt-1 font-display text-sm font-semibold text-white sm:text-base">
                        {article.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                        {article.excerpt}
                      </p>
                    </div>
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-zinc-500 transition-all group-hover:translate-x-0.5 group-hover:text-[#EF233C]" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] bg-white/[0.02] px-4 py-3 text-xs text-zinc-400 sm:px-5">
          <span className="tabular-nums">
            {results.length} {results.length === 1 ? 'article' : 'articles'} matched
          </span>
          <button
            type="button"
            onClick={openFullResults}
            className="cursor-pointer font-medium text-[#FF6B7F] hover:text-white"
          >
            Open in All Articles view
          </button>
        </div>
      </div>
    </div>
  );
}
