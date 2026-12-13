import React, { createContext, useContext } from 'react';
import type { Article, CategoryInfo } from '../types/blog';

export interface ContentStore {
  articles: Article[];
  featuredArticles: Article[];
  categories: CategoryInfo[];
}

const ContentContext = createContext<ContentStore>({
  articles: [],
  featuredArticles: [],
  categories: [],
});

export function ContentProvider({
  articles,
  categories,
  children,
}: {
  articles: Article[];
  categories: CategoryInfo[];
  children: React.ReactNode;
}) {
  const featuredArticles = articles.filter((a) => a.featured);
  return (
    <ContentContext.Provider value={{ articles, featuredArticles, categories }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  return useContext(ContentContext);
}
