import type { Article, CategoryInfo } from '../types/blog';
import { parseArticleMarkdown, slugify } from './markdown';

export interface ConfiguredCategory {
  name: string;
  slug?: string;
  description: string;
}

export function loadCategoriesFromMap(files: Record<string, string>): ConfiguredCategory[] {
  const categories: ConfiguredCategory[] = [];

  for (const [filePath, raw] of Object.entries(files)) {
    const filename = filePath.split('/').pop() || '';
    const fallbackSlug = filename.replace(/\.json$/i, '');

    try {
      const parsed = JSON.parse(raw) as Partial<ConfiguredCategory>;
      const name = typeof parsed?.name === 'string' ? parsed.name.trim() : '';
      if (!name) continue;

      const rawSlug =
        typeof parsed.slug === 'string' && parsed.slug.trim()
          ? parsed.slug.trim()
          : slugify(name) || slugify(fallbackSlug);
      const description =
        typeof parsed.description === 'string' && parsed.description.trim()
          ? parsed.description.trim()
          : `Articles and technical notes categorized under ${name}.`;

      categories.push({
        name,
        slug: slugify(rawSlug) || slugify(name),
        description,
      });
    } catch {
      // Ignore malformed category JSON files rather than crashing the build
    }
  }

  return categories.sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
  );
}

export function loadArticlesFromMap(
  files: Record<string, string>,
  explicitBase?: string
): Article[] {
  const articles: Article[] = [];

  for (const [filePath, raw] of Object.entries(files)) {
    const filename = filePath.split('/').pop() || 'article.md';
    const parsed = parseArticleMarkdown(raw, filename, explicitBase);
    if (parsed && !parsed.draft) {
      articles.push(parsed);
    }
  }

  return articles.sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) return dateDiff;
    return a.title.localeCompare(b.title);
  });
}

export function buildCategoryDirectory(
  articles: Article[],
  configured: ConfiguredCategory[]
): CategoryInfo[] {
  const counts = new Map<string, number>();
  const displayNames = new Map<string, string>();

  for (const article of articles) {
    for (const cat of article.categories) {
      const normalized = cat.trim();
      if (!normalized) continue;
      const lower = normalized.toLowerCase();
      counts.set(lower, (counts.get(lower) ?? 0) + 1);
      if (!displayNames.has(lower)) {
        displayNames.set(lower, normalized);
      }
    }
  }

  const directory: CategoryInfo[] = [];
  const seen = new Set<string>();

  for (const item of configured) {
    const key = item.name.trim();
    const lower = key.toLowerCase();
    if (!key || seen.has(lower)) continue;
    seen.add(lower);
    const resolvedSlug = item.slug && item.slug.trim() ? slugify(item.slug) : slugify(key);
    directory.push({
      name: key,
      slug: resolvedSlug || slugify(key),
      description: item.description,
      count: counts.get(lower) ?? 0,
    });
  }

  for (const [lower, count] of counts.entries()) {
    if (!seen.has(lower)) {
      seen.add(lower);
      const catName = displayNames.get(lower) || lower;
      directory.push({
        name: catName,
        slug: slugify(catName),
        description: `Articles and technical notes categorized under ${catName}.`,
        count,
      });
    }
  }

  return directory;
}

export function resolveCategorySlug(categoryName: string, list: CategoryInfo[]): string {
  const target = categoryName.trim().toLowerCase();
  const matched = list.find((c) => c.name.toLowerCase() === target);
  return matched ? matched.slug : slugify(categoryName);
}

export function getArticleBySlug(slug: string, list: Article[]): Article | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  return list.find((a) => a.slug.toLowerCase() === clean);
}

export function getCategoryBySlug(
  slug: string,
  list: CategoryInfo[]
): CategoryInfo | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  return list.find((c) => c.slug.toLowerCase() === clean);
}

export function getArticlesByCategory(categoryName: string, list: Article[]): Article[] {
  if (!categoryName || categoryName === 'All') return list;
  const target = categoryName.toLowerCase();
  return list.filter((article) =>
    article.categories.some((c) => c.toLowerCase() === target)
  );
}

export function searchArticles(
  query: string,
  categoryName: string,
  list: Article[]
): Article[] {
  const byCategory = getArticlesByCategory(categoryName, list);
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return byCategory;

  const terms = trimmed.split(/\s+/).filter(Boolean);
  return byCategory.filter((article) => {
    const searchable = [
      article.title,
      article.excerpt,
      article.categories.join(' '),
      article.tags.join(' '),
    ]
      .join(' ')
      .toLowerCase();

    return terms.every((term) => searchable.includes(term));
  });
}

export function getRelatedArticles(
  current: Article,
  list: Article[],
  limit = 3
): Article[] {
  const candidates = list.filter((a) => a.slug !== current.slug);
  const currentCats = new Set(current.categories.map((c) => c.toLowerCase()));
  const currentTags = new Set(current.tags.map((t) => t.toLowerCase()));

  return candidates
    .map((candidate) => {
      let score = 0;
      for (const c of candidate.categories) {
        if (currentCats.has(c.toLowerCase())) score += 3;
      }
      for (const t of candidate.tags) {
        if (currentTags.has(t.toLowerCase())) score += 1;
      }
      return { candidate, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.candidate.date.localeCompare(a.candidate.date);
    })
    .slice(0, limit)
    .map((item) => item.candidate);
}
