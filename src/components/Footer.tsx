import React from 'react';
import { SITE_CONFIG } from '../config/site';
import { Link } from '../lib/router';
import { GitHubIcon, LinkedInIcon } from './SocialIcons';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-white/[0.08] bg-black/80">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <Link
              to="/"
              className="font-display text-lg font-bold tracking-tight text-white"
            >
              Spandana<span className="text-[#EF233C]">&apos;</span>s Tech Journal
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
              {SITE_CONFIG.description}
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-display text-xs font-semibold tracking-wider text-zinc-300">
              Navigation
            </h2>
            <nav aria-label="Footer navigation" className="mt-4 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-zinc-400">
              <Link to="/" className="transition-colors hover:text-white">
                Home
              </Link>
              <Link to="/articles" className="transition-colors hover:text-white">
                Articles
              </Link>
              <Link to="/categories" className="transition-colors hover:text-white">
                Categories
              </Link>
              <Link to="/about" className="transition-colors hover:text-white">
                About
              </Link>
            </nav>
          </div>

          <div className="md:col-span-3 md:text-right">
            <h2 className="font-display text-xs font-semibold tracking-wider text-zinc-300">
              Connect
            </h2>
            <div className="mt-4 flex items-center gap-3 md:justify-end">
              <a
                href={SITE_CONFIG.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-[#EF233C]/45 hover:text-white"
              >
                <LinkedInIcon className="h-3.5 w-3.5" />
                <span>LinkedIn</span>
              </a>
              <a
                href={SITE_CONFIG.social.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-[#EF233C]/45 hover:text-white"
              >
                <GitHubIcon className="h-3.5 w-3.5" />
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/[0.07] pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} {SITE_CONFIG.name}. All rights reserved.</p>
          <p>{SITE_CONFIG.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
