import type { Article, CategoryInfo } from '../types/blog';
import { parseArticleMarkdown, slugify } from './markdown';

export interface ConfiguredCategory {
  name: string;
  description: string;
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
  for (const article of articles) {
    for (const cat of article.categories) {
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
  }

  const directory: CategoryInfo[] = [];
  const seen = new Set<string>();

  for (const item of configured) {
    const key = item.name.trim();
    if (!key || seen.has(key.toLowerCase())) continue;
    seen.add(key.toLowerCase());
    directory.push({
      name: key,
      slug: slugify(key),
      description: item.description,
      count: counts.get(key) ?? 0,
    });
  }

  for (const [catName, count] of counts.entries()) {
    if (!seen.has(catName.toLowerCase())) {
      seen.add(catName.toLowerCase());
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
