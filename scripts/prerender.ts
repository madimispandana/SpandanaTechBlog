import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from '../src/App';
import { SITE_CONFIG, normalizeBasePath } from '../src/config/site';
import {
  buildCategoryDirectory,
  loadArticlesFromMap,
  loadCategoriesFromMap,
} from '../src/lib/articleHelpers';
import { buildArticleSeo, buildCanonicalUrl, buildHomeSeo, type PageSeoMeta } from '../src/lib/seo';

const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const BLOG_DIR = path.join(ROOT_DIR, 'content', 'blog');
const CATEGORIES_DIR = path.join(ROOT_DIR, 'content', 'categories');
const BASE_PATH = normalizeBasePath(process.env.BASE_PATH || '/');

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function applySeoToTemplate(template: string, meta: PageSeoMeta, appHtml: string): string {
  const canonicalUrl = buildCanonicalUrl(meta.canonicalPath);
  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(meta.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeAttr(meta.ogType || 'website')}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
  );

  const extraHead: string[] = [];
  if (meta.ogImage) {
    extraHead.push(`<meta property="og:image" content="${escapeAttr(meta.ogImage)}" />`);
    extraHead.push(`<meta name="twitter:image" content="${escapeAttr(meta.ogImage)}" />`);
  }
  if (meta.publishedTime) {
    extraHead.push(
      `<meta property="article:published_time" content="${escapeAttr(meta.publishedTime)}" />`
    );
  }
  if (meta.keywords && meta.keywords.length > 0) {
    extraHead.push(`<meta name="keywords" content="${escapeAttr(meta.keywords.join(', '))}" />`);
  }
  if (meta.jsonLd) {
    extraHead.push(
      `<script id="page-json-ld" type="application/ld+json">${JSON.stringify(meta.jsonLd)}</script>`
    );
  }

  html = html.replace('<!--SSR_HEAD-->', extraHead.join('\n    '));
  html = html.replace('<!--SSR_OUTLET-->', appHtml);
  return html;
}

function writeRouteFile(relativeOutPath: string, content: string) {
  const fullPath = path.join(DIST_DIR, relativeOutPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, 'utf-8');
}

function runPrerender() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error('dist/index.html not found. Run vite build before prerender.');
  }
  const template = fs.readFileSync(templatePath, 'utf-8');

  // Read Markdown articles from content/blog
  const fileMap: Record<string, string> = {};
  if (fs.existsSync(BLOG_DIR)) {
    for (const file of fs.readdirSync(BLOG_DIR)) {
      if (file.endsWith('.md') || file.endsWith('.mdx')) {
        fileMap[file] = fs.readFileSync(path.join(BLOG_DIR, file), 'utf-8');
      }
    }
  }

  // Read per-category entries from content/categories
  const categoryFileMap: Record<string, string> = {};
  if (fs.existsSync(CATEGORIES_DIR)) {
    for (const file of fs.readdirSync(CATEGORIES_DIR)) {
      if (file.endsWith('.json')) {
        categoryFileMap[file] = fs.readFileSync(path.join(CATEGORIES_DIR, file), 'utf-8');
      }
    }
  }

  const configuredCategories = loadCategoriesFromMap(categoryFileMap);
  const articles = loadArticlesFromMap(fileMap, BASE_PATH);
  const categories = buildCategoryDirectory(articles, configuredCategories);

  interface RouteSpec {
    routePath: string;
    outputFile: string;
    meta: PageSeoMeta;
    includeInSitemap: boolean;
    lastmod?: string;
  }

  const routes: RouteSpec[] = [
    {
      routePath: '/',
      outputFile: 'index.html',
      meta: buildHomeSeo(),
      includeInSitemap: true,
    },
    {
      routePath: '/articles',
      outputFile: 'articles/index.html',
      meta: {
        title: `All Articles — ${SITE_CONFIG.name}`,
        description: `Browse and search all technical articles published on ${SITE_CONFIG.name}.`,
        canonicalPath: '/articles/',
        ogType: 'website',
      },
      includeInSitemap: true,
    },
    {
      routePath: '/categories',
      outputFile: 'categories/index.html',
      meta: {
        title: `Categories — ${SITE_CONFIG.name}`,
        description: `Explore technical writing topics and categories across ${SITE_CONFIG.name}.`,
        canonicalPath: '/categories/',
        ogType: 'website',
      },
      includeInSitemap: true,
    },
    {
      routePath: '/about',
      outputFile: 'about/index.html',
      meta: {
        title: `About — ${SITE_CONFIG.name}`,
        description: SITE_CONFIG.authorBioShort,
        canonicalPath: '/about/',
        ogType: 'website',
      },
      includeInSitemap: true,
    },
    {
      routePath: '/404',
      outputFile: '404.html',
      meta: {
        title: `Page Not Found — ${SITE_CONFIG.name}`,
        description: 'The requested page could not be found.',
        canonicalPath: '/',
        ogType: 'website',
      },
      includeInSitemap: false,
    },
  ];

  // Category pages
  for (const cat of categories) {
    routes.push({
      routePath: `/categories/${cat.slug}`,
      outputFile: `categories/${cat.slug}/index.html`,
      meta: {
        title: `${cat.name} Articles — ${SITE_CONFIG.name}`,
        description: cat.description,
        canonicalPath: `/categories/${cat.slug}/`,
        ogType: 'website',
      },
      includeInSitemap: true,
    });
  }

  // Individual article pages
  for (const article of articles) {
    routes.push({
      routePath: `/blog/${article.slug}`,
      outputFile: `blog/${article.slug}/index.html`,
      meta: buildArticleSeo(article),
      includeInSitemap: true,
      lastmod: article.date,
    });
  }

  // Render every static HTML page
  for (const route of routes) {
    const appHtml = renderToString(
      React.createElement(App, {
        articles,
        categories,
        initialPath: route.routePath,
        basePath: BASE_PATH,
      })
    );
    const fullHtml = applySeoToTemplate(template, route.meta, appHtml);
    writeRouteFile(route.outputFile, fullHtml);
  }

  // Generate sitemap.xml
  const today = new Date().toISOString().slice(0, 10);
  const sitemapUrls = routes
    .filter((r) => r.includeInSitemap)
    .map((r) => {
      const loc = buildCanonicalUrl(r.meta.canonicalPath);
      const lastmod = r.lastmod || today;
      return `  <url>\n    <loc>${escapeAttr(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`;
    })
    .join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls}\n</urlset>\n`;
  writeRouteFile('sitemap.xml', sitemapXml);

  // Generate robots.txt
  const sitemapPublicUrl = `${SITE_CONFIG.productionUrl.replace(/\/+$/, '')}/sitemap.xml`;
  const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${sitemapPublicUrl}\n`;
  writeRouteFile('robots.txt', robotsTxt);

  // Prevent GitHub Pages Jekyll processing
  writeRouteFile('.nojekyll', '');

  console.log(
    `Prerendered ${routes.length} static routes (${articles.length} articles, ${categories.length} categories), sitemap.xml, and robots.txt for base "${BASE_PATH}".`
  );
}

runPrerender();
