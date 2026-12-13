import React, { useEffect, useState } from 'react';
import type { Article, CategoryInfo } from './types/blog';
import { ContentProvider } from './lib/contentContext';
import { RouterProvider, useRouter } from './lib/router';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SearchModal } from './components/SearchModal';
import { HomePage } from './pages/HomePage';
import { ArticlesPage } from './pages/ArticlesPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CategoryDetailPage } from './pages/CategoryDetailPage';
import { ArticlePage } from './pages/ArticlePage';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';

export interface AppProps {
  articles: Article[];
  categories: CategoryInfo[];
  initialPath?: string;
  basePath?: string;
}

function RouteView() {
  const { pathname } = useRouter();

  if (pathname === '/' || pathname === '') {
    return <HomePage />;
  }

  if (pathname === '/articles') {
    return <ArticlesPage />;
  }

  if (pathname === '/categories') {
    return <CategoriesPage />;
  }

  if (pathname.startsWith('/categories/')) {
    const slug = decodeURIComponent(pathname.slice('/categories/'.length));
    if (slug && !slug.includes('/')) {
      return <CategoryDetailPage slug={slug} />;
    }
  }

  if (pathname.startsWith('/blog/')) {
    const slug = decodeURIComponent(pathname.slice('/blog/'.length));
    if (slug && !slug.includes('/')) {
      return <ArticlePage slug={slug} />;
    }
  }

  if (pathname === '/about') {
    return <AboutPage />;
  }

  return <NotFoundPage />;
}

function JournalShell() {
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="noir-ambient-bg relative flex min-h-screen flex-col overflow-x-clip text-zinc-100">
      {/* Subtle geometric grid and drifting starfield background */}
      <div
        aria-hidden="true"
        className="noir-grid-overlay pointer-events-none fixed inset-0 z-0 opacity-75"
      />
      <div
        aria-hidden="true"
        className="noir-starfield pointer-events-none fixed -inset-48 z-0 opacity-50"
      />

      {/* Keyboard skip link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#EF233C] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar onOpenSearch={() => setSearchOpen(true)} />

        <main id="main-content" className="flex-1">
          <RouteView />
        </main>

        <Footer />
      </div>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

export default function App({ articles, categories, initialPath, basePath }: AppProps) {
  return (
    <ContentProvider articles={articles} categories={categories}>
      <RouterProvider initialPath={initialPath} basePath={basePath}>
        <JournalShell />
      </RouterProvider>
    </ContentProvider>
  );
}
