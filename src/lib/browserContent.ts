import categoriesConfig from '../../content/settings/categories.json';
import { buildCategoryDirectory, loadArticlesFromMap } from './articleHelpers';

const rawArticleModules = import.meta.glob('/content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export function getBrowserContent() {
  const articles = loadArticlesFromMap(rawArticleModules);
  const categories = buildCategoryDirectory(articles, categoriesConfig.categories || []);
  return { articles, categories };
}
