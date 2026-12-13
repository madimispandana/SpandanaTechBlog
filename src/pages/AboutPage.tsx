import React, { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useContent } from '../lib/contentContext';
import { usePageSeo } from '../lib/seo';
import { Link } from '../lib/router';
import { GitHubIcon, LinkedInIcon } from '../components/SocialIcons';

export function AboutPage() {
  const { categories } = useContent();

  usePageSeo(
    useMemo(
      () => ({
        title: `About — ${SITE_CONFIG.name}`,
        description: SITE_CONFIG.authorBioShort,
        canonicalPath: '/about/',
        ogType: 'website',
      }),
      []
    )
  );

  return (
    <div className="mx-auto max-w-4xl px-4 pt-12 sm:px-6 sm:pt-16">
      <header>
        <p className="text-xs font-medium tracking-[0.16em] text-[#FF6B7F] uppercase">
          About
        </p>
        <h1
          className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          {SITE_CONFIG.name}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-300 sm:text-lg">
          {SITE_CONFIG.tagline}
        </p>
      </header>

      <div className="mt-10 space-y-10 border-t border-white/[0.08] pt-10">
        <section aria-labelledby="about-intro-heading" className="max-w-2xl space-y-4">
          <h2
            id="about-intro-heading"
            className="font-display text-xl font-bold text-white sm:text-2xl"
          >
            Hello, I&apos;m {SITE_CONFIG.authorName}
          </h2>
          <p className="text-base leading-relaxed text-zinc-300">
            {SITE_CONFIG.authorBioShort}
          </p>
          <p className="text-base leading-relaxed text-zinc-400">
            {SITE_CONFIG.description}
          </p>
        </section>

        <section
          aria-labelledby="about-topics-heading"
          className="border-t border-white/[0.08] pt-10"
        >
          <h2
            id="about-topics-heading"
            className="font-display text-xl font-bold text-white sm:text-2xl"
          >
            Topics Covered in This Journal
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Articles are organized around the technologies and engineering themes I explore.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/categories/${cat.slug}`}
                className="group rounded-xl border border-white/[0.08] bg-[#0B0B0F] p-5 transition-colors hover:border-[#EF233C]/45"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-base font-semibold text-white">
                    {cat.name}
                  </span>
                  <span className="text-xs text-[#FF6B7F] tabular-nums">
                    {cat.count} {cat.count === 1 ? 'post' : 'posts'}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  {cat.description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="about-connect-heading"
          className="border-t border-white/[0.08] pt-10"
        >
          <h2
            id="about-connect-heading"
            className="font-display text-xl font-bold text-white sm:text-2xl"
          >
            Connect & Read
          </h2>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href={SITE_CONFIG.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-[#EF233C]/50 hover:text-white"
            >
              <LinkedInIcon className="h-4 w-4" />
              <span>LinkedIn</span>
            </a>

            <a
              href={SITE_CONFIG.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-[#EF233C]/50 hover:text-white"
            >
              <GitHubIcon className="h-4 w-4" />
              <span>GitHub</span>
            </a>

            <Link
              to="/articles"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#EF233C]/60 bg-[#EF233C]/15 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#EF233C]/25"
            >
              <span>Explore Articles</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
