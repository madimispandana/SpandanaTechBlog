import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { Article } from '../types/blog';
import { formatDisplayDate } from '../lib/markdown';
import { Link } from '../lib/router';
import { ArticleCover } from './ArticleCover';

interface ArticleCardProps {
  article: Article;
  featured?: boolean;
  priorityImage?: boolean;
}

export function ArticleCard({
  article,
  featured = false,
  priorityImage = false,
}: ArticleCardProps) {
  const primaryCategory = article.categories[0] || 'Software Engineering';
  const secondaryCategories = article.categories.slice(1, 3);

  return (
    <article className="group noir-card relative flex h-full flex-col overflow-hidden rounded-2xl">
      <Link
        to={`/blog/${article.slug}`}
        className="flex h-full flex-col focus-visible:outline-none"
        aria-label={`Read article: ${article.title}`}
      >
        {article.coverImage && (
          <ArticleCover
            src={article.coverImage}
            alt={article.coverAlt || article.title}
            title={article.title}
            category={primaryCategory}
            priority={priorityImage}
            className={featured ? 'aspect-[16/9] w-full' : 'aspect-[16/9] w-full'}
          />
        )}

        <div className={`flex flex-1 flex-col ${featured ? 'p-6 sm:p-7' : 'p-5 sm:p-6'}`}>
          {/* Clean unboxed metadata row */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 tabular-nums">
            <span className="font-medium text-[#FF6B7F]">{primaryCategory}</span>
            {secondaryCategories.map((cat) => (
              <React.Fragment key={cat}>
                <span aria-hidden="true" className="text-zinc-600">/</span>
                <span className="text-zinc-400">{cat}</span>
              </React.Fragment>
            ))}
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <time dateTime={article.date}>{formatDisplayDate(article.date)}</time>
            <span aria-hidden="true" className="text-zinc-600">·</span>
            <span>{article.readingTimeMinutes} min read</span>
          </div>

          <h3
            className={`mt-3 font-display font-bold tracking-tight text-white transition-colors duration-200 group-hover:text-white ${
              featured ? 'text-xl sm:text-2xl leading-snug' : 'text-lg sm:text-xl leading-snug'
            }`}
            style={{ textWrap: 'balance' }}
          >
            {article.title}
          </h3>

          <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-zinc-400">
            {article.excerpt}
          </p>

          <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 text-sm font-medium text-zinc-200 transition-colors group-hover:text-white">
            <span>Read Article</span>
            <ArrowRight className="h-4 w-4 text-[#EF233C] transition-transform duration-200 group-hover:translate-x-1" />
          </div>
        </div>
      </Link>
    </article>
  );
}
