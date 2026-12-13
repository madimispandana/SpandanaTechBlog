import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { getBrowserContent } from './lib/browserContent.ts';
import './index.css';

const { articles, categories } = getBrowserContent();

createRoot(document.getElementById('root')!).render(
  <App articles={articles} categories={categories} />
);
