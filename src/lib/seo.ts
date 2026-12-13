import { useEffect } from 'react';
import { SITE_CONFIG } from '../config/site';
import type { Article } from '../types/blog';

export interface PageSeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  publishedTime?: string;
  keywords?: string[];
  jsonLd?: Record<string, unknown>;
}

export function buildCanonicalUrl(path: string): string {
  const root = SITE_CONFIG.productionUrl.replace(/\/+$/, '');
  const clean = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}/`;
  return `${root}${clean}`;
}

export function buildHomeSeo(): PageSeoMeta {
  const url = buildCanonicalUrl('/');
  return {
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.tagline}`,
    description: SITE_CONFIG.description,
    canonicalPath: '/',
    ogType: 'website',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: SITE_CONFIG.name,
      description: SITE_CONFIG.description,
      url,
      author: {
        '@type': 'Person',
        name: SITE_CONFIG.authorName,
      },
    },
  };
}

export function buildArticleSeo(article: Article): PageSeoMeta {
  const canonicalPath = `/blog/${article.slug}/`;
  const url = buildCanonicalUrl(canonicalPath);
  const ogImage = article.coverImage
    ? `${SITE_CONFIG.productionUrl.replace(/\/+$/, '')}${article.coverImage.startsWith('/') ? article.coverImage : `/${article.coverImage}`}`
    : undefined;

  return {
    title: `${article.title} — ${SITE_CONFIG.name}`,
    description: article.excerpt,
    canonicalPath,
    ogType: 'article',
    ogImage,
    publishedTime: article.date,
    keywords: [...article.categories, ...article.tags],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.excerpt,
      datePublished: article.date,
      dateModified: article.date,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': url,
      },
      author: {
        '@type': 'Person',
        name: SITE_CONFIG.authorName,
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_CONFIG.name,
      },
      keywords: [...article.categories, ...article.tags].join(', '),
      ...(ogImage ? { image: [ogImage] } : {}),
    },
  };
}

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    document.head.appendChild(el);
  }
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
}

export function usePageSeo(meta: PageSeoMeta) {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const canonicalUrl = buildCanonicalUrl(meta.canonicalPath);
    document.title = meta.title;

    upsertMeta('meta[name="description"]', { name: 'description', content: meta.description });
    upsertMeta('meta[property="og:type"]', {
      property: 'og:type',
      content: meta.ogType || 'website',
    });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: meta.title });
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: meta.description,
    });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: meta.title });
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: meta.description,
    });

    if (meta.ogImage) {
      upsertMeta('meta[property="og:image"]', { property: 'og:image', content: meta.ogImage });
      upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: meta.ogImage });
    }

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const scriptId = 'page-json-ld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (meta.jsonLd) {
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = scriptId;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }
      scriptEl.textContent = JSON.stringify(meta.jsonLd);
    } else if (scriptEl) {
      scriptEl.remove();
    }
  }, [
    meta.title,
    meta.description,
    meta.canonicalPath,
    meta.ogType,
    meta.ogImage,
    meta.jsonLd,
  ]);
}
