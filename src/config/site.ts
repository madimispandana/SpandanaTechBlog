export const SITE_CONFIG = {
  name: "Spandana's Tech Journal",
  shortName: "Spandana's Journal",
  tagline: 'Learning. Building. Sharing.',
  description:
    'A space where I document my journey in software engineering, cloud technologies, AI and everything I learn along the way.',
  heroSubtitle:
    'Exploring technology, solving problems and documenting the journey one blog at a time.',
  authorName: 'Spandana',
  authorBioShort:
    "Hi, I'm Spandana. I'm a software developer who enjoys learning, building applications and exploring emerging technologies. This journal is where I share my learnings and experiences.",
  productionUrl: 'https://madimispandana.github.io/spandana-tech-blog',
  repositoryName: 'spandana-tech-blog',
  social: {
    // Update these placeholder URLs with your actual social profile URLs in src/config/site.ts
    linkedin: 'https://www.linkedin.com/in/your-linkedin-profile',
    github: 'https://github.com/madimispandana',
  },
} as const;

export function normalizeBasePath(rawBase?: string): string {
  const base = rawBase ?? (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) ?? '/';
  if (!base || base === '/') return '/';
  const withLeading = base.startsWith('/') ? base : `/${base}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/**
 * Resolves a site-relative path (like "/blog/my-post/" or "/assets/images/pic.jpg")
 * against the configured Vite / GitHub Pages base path.
 */
export function withBase(path: string, explicitBase?: string): string {
  if (!path) return normalizeBasePath(explicitBase);
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('mailto:') ||
    path.startsWith('data:') ||
    path.startsWith('#')
  ) {
    return path;
  }

  const base = normalizeBasePath(explicitBase);
  if (base !== '/' && path.startsWith(base)) {
    return path;
  }

  const clean = path.startsWith('/') ? path.slice(1) : path;
  return `${base}${clean}`;
}

export function stripBase(pathname: string, explicitBase?: string): string {
  const base = normalizeBasePath(explicitBase);
  if (base === '/') return pathname || '/';
  const baseNoTrailing = base.slice(0, -1);
  if (pathname === baseNoTrailing || pathname === base) {
    return '/';
  }
  if (pathname.startsWith(base)) {
    return `/${pathname.slice(base.length)}`;
  }
  return pathname || '/';
}
