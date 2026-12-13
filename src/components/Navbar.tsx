import React, { useEffect, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { Link, useRouter } from '../lib/router';
import { GitHubIcon, LinkedInIcon } from './SocialIcons';

interface NavbarProps {
  onOpenSearch: () => void;
}

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'All Articles', to: '/articles' },
  { label: 'Categories', to: '/categories' },
  { label: 'About', to: '/about' },
];

export function Navbar({ onOpenSearch }: NavbarProps) {
  const { pathname } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <header className="sticky top-3 z-40 mx-auto w-full max-w-6xl px-4 sm:px-6">
      <div className="flex items-center justify-between gap-4 rounded-full border border-white/[0.09] bg-black/75 px-4 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:px-6">
        {/* Zone 1: Brand wordmark */}
        <Link
          to="/"
          className="font-display text-sm font-bold tracking-tight text-white whitespace-nowrap shrink-0 transition-colors hover:text-zinc-200 sm:text-base"
        >
          Spandana<span className="text-[#EF233C]">&apos;</span>s Tech Journal
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#EF233C]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Search + Social links + Mobile toggle */}
        <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search articles"
            title="Search articles (Ctrl+K)"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-300 transition-colors hover:border-[#EF233C]/50 hover:bg-[#EF233C]/10 hover:text-white"
          >
            <Search className="h-4 w-4" />
          </button>

          <a
            href={SITE_CONFIG.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            title="LinkedIn"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <LinkedInIcon className="h-4 w-4" />
          </a>

          <a
            href={SITE_CONFIG.social.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            title="GitHub"
            className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-zinc-200 transition-colors hover:border-white/25 md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="mt-2 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#09090D]/95 p-3 shadow-2xl backdrop-blur-xl md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex min-h-[44px] items-center rounded-xl px-4 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#EF233C]/15 text-white'
                      : 'text-zinc-300 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 flex items-center gap-2 border-t border-white/[0.08] pt-3 px-2">
            <a
              href={SITE_CONFIG.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] text-xs font-medium text-zinc-300 hover:text-white"
            >
              <LinkedInIcon className="h-4 w-4" />
              <span>LinkedIn</span>
            </a>
            <a
              href={SITE_CONFIG.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] text-xs font-medium text-zinc-300 hover:text-white"
            >
              <GitHubIcon className="h-4 w-4" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
