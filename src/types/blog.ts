export interface TocItem {
  id: string;
  text: string;
  level: 1 | 2 | 3 | 4;
}

export interface ArticleFrontmatter {
  title: string;
  slug: string;
  excerpt: string;
  date: string;
  categories: string[];
  tags: string[];
  featured: boolean;
  draft: boolean;
  coverImage?: string;
  coverAlt?: string;
}

export interface Article extends ArticleFrontmatter {
  filename: string;
  readingTimeMinutes: number;
  wordCount: number;
  markdown: string;
  html: string;
  toc: TocItem[];
}

export interface CategoryInfo {
  name: string;
  slug: string;
  description: string;
  count: number;
}
