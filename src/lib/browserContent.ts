import {
  buildCategoryDirectory,
  loadArticlesFromMap,
  loadCategoriesFromMap,
} from './articleHelpers';

const rawArticleModules = import.meta.glob('/content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const rawCategoryModules = import.meta.glob('/content/categories/*.json', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export function getBrowserContent() {
  const articles = loadArticlesFromMap(rawArticleModules);
  const configuredCategories = loadCategoriesFromMap(rawCategoryModules);
  const categories = buildCategoryDirectory(articles, configuredCategories);
  return { articles, categories };
}
