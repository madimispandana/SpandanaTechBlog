import { load as loadYaml } from 'js-yaml';
import { Marked, type Tokens } from 'marked';
import hljs from 'highlight.js/lib/core';
import csharp from 'highlight.js/lib/languages/csharp';
import typescript from 'highlight.js/lib/languages/typescript';
import javascript from 'highlight.js/lib/languages/javascript';
import json from 'highlight.js/lib/languages/json';
import yamlLang from 'highlight.js/lib/languages/yaml';
import bash from 'highlight.js/lib/languages/bash';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import sql from 'highlight.js/lib/languages/sql';
import python from 'highlight.js/lib/languages/python';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import plaintext from 'highlight.js/lib/languages/plaintext';
import type { Article, TocItem } from '../types/blog';
import { withBase } from '../config/site';

hljs.registerLanguage('csharp', csharp);
hljs.registerLanguage('cs', csharp);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('js', javascript);
hljs.registerLanguage('json', json);
hljs.registerLanguage('yaml', yamlLang);
hljs.registerLanguage('yml', yamlLang);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sh', bash);
hljs.registerLanguage('shell', bash);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('python', python);
hljs.registerLanguage('py', python);
hljs.registerLanguage('dockerfile', dockerfile);
hljs.registerLanguage('text', plaintext);
hljs.registerLanguage('plaintext', plaintext);

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/asp\.net/g, 'aspnet')
    .replace(/\.net/g, 'dotnet')
    .replace(/c#/g, 'csharp')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, '')).trim();
}

function splitFrontmatter(raw: string): { data: Record<string, unknown>; content: string } {
  const normalized = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const match = normalized.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)([\s\S]*)$/);
  if (!match) {
    return { data: {}, content: normalized };
  }

  let parsed: Record<string, unknown> = {};
  try {
    const loaded = loadYaml(match[1]);
    if (loaded && typeof loaded === 'object') {
      parsed = loaded as Record<string, unknown>;
    }
  } catch {
    parsed = {};
  }

  return { data: parsed, content: match[2].trim() };
}

function parseBooleanFlag(val: unknown): boolean {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'string') return val.trim().toLowerCase() === 'true';
  return false;
}

function normalizeCoverImage(val: unknown): string | undefined {
  if (typeof val === 'string' && val.trim()) {
    return val.trim();
  }
  if (Array.isArray(val) && typeof val[0] === 'string' && val[0].trim()) {
    return val[0].trim();
  }
  return undefined;
}

function normalizeStringArray(val: unknown): string[] {
  if (Array.isArray(val)) {
    return val
      .map((item) => (typeof item === 'string' ? item.trim() : String(item ?? '').trim()))
      .filter(Boolean);
  }
  if (typeof val === 'string' && val.trim()) {
    return val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeDate(val: unknown): string {
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return val.toISOString().slice(0, 10);
  }
  if (typeof val === 'string' && val.trim()) {
    return val.trim().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

export function formatDisplayDate(dateStr: string): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(dt);
  }
  return dateStr;
}

export function parseArticleMarkdown(
  raw: string,
  filename: string,
  explicitBase?: string
): Article | null {
  const { data, content } = splitFrontmatter(raw);

  const title = typeof data.title === 'string' ? data.title.trim() : '';
  if (!title) return null;

  const fallbackSlug = filename.replace(/\.mdx?$/i, '');
  const rawSlug = typeof data.slug === 'string' && data.slug.trim() ? data.slug.trim() : fallbackSlug;
  const slug = slugify(rawSlug) || slugify(title);

  const excerpt =
    typeof data.excerpt === 'string' && data.excerpt.trim()
      ? data.excerpt.trim()
      : content
          .replace(/^>.*\n?/gm, '')
          .replace(/```[\s\S]*?```/g, '')
          .replace(/[#*_`[\]()]/g, '')
          .trim()
          .slice(0, 165) + '…';

  const categories = normalizeStringArray(data.categories);
  const tags = normalizeStringArray(data.tags);
  const date = normalizeDate(data.date);
  const featured = parseBooleanFlag(data.featured);
  const draft = parseBooleanFlag(data.draft);

  const coverImage = normalizeCoverImage(data.coverImage);
  const coverAlt =
    typeof data.coverAlt === 'string' && data.coverAlt.trim()
      ? data.coverAlt.trim()
      : `${title} cover illustration`;

  const toc: TocItem[] = [];
  const usedIds = new Map<string, number>();

  const instance = new Marked({
    gfm: true,
    breaks: false,
  });

  const renderer = new instance.Renderer();

  renderer.heading = function (this, token: Tokens.Heading): string {
    const innerHtml = this.parser.parseInline(token.tokens);
    const plain = stripTags(innerHtml);
    const baseId = slugify(plain) || 'section';
    const seen = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, seen + 1);
    const id = seen === 0 ? baseId : `${baseId}-${seen + 1}`;

    if (token.depth >= 1 && token.depth <= 4) {
      toc.push({ id, text: plain, level: token.depth as TocItem['level'] });
    }

    return `<h${token.depth} id="${escapeHtml(id)}" class="article-heading scroll-mt-28"><a href="#${escapeHtml(id)}" class="heading-anchor" aria-label="Link to ${escapeHtml(plain)}">${innerHtml}</a></h${token.depth}>`;
  };

  renderer.code = function (token: Tokens.Code): string {
    const lang = (token.lang || '').trim().toLowerCase().split(/\s+/)[0];
    const hasLang = Boolean(lang && hljs.getLanguage(lang));
    const highlighted = hasLang
      ? hljs.highlight(token.text, { language: lang }).value
      : escapeHtml(token.text);
    const label = lang ? lang.toUpperCase() : 'CODE';
    const encodedRaw = encodeURIComponent(token.text);

    return `<div class="code-block-wrapper" data-code-lang="${escapeHtml(lang || 'text')}"><div class="code-block-header"><span class="code-block-lang">${escapeHtml(label)}</span><button type="button" class="code-copy-btn" data-copy-code="${escapeHtml(encodedRaw)}" aria-label="Copy code snippet">Copy</button></div><pre class="code-block-pre"><code class="hljs ${hasLang ? `language-${escapeHtml(lang)}` : ''}">${highlighted}</code></pre></div>`;
  };

  renderer.image = function (token: Tokens.Image): string {
    const resolvedSrc = withBase(token.href || '', explicitBase);
    const alt = escapeHtml(token.text || '');
    const titleAttr = token.title ? ` title="${escapeHtml(token.title)}"` : '';
    const caption = token.title
      ? `<figcaption class="article-figcaption">${escapeHtml(token.title)}</figcaption>`
      : '';
    return `<figure class="article-figure"><img src="${escapeHtml(resolvedSrc)}" alt="${alt}"${titleAttr} loading="lazy" referrerpolicy="no-referrer" class="article-img" />${caption}</figure>`;
  };

  renderer.link = function (this, token: Tokens.Link): string {
    const text = this.parser.parseInline(token.tokens);
    const href = token.href || '#';
    const isExternal = /^https?:\/\//i.test(href);
    const resolvedHref = isExternal ? href : withBase(href, explicitBase);
    const extraAttrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    const titleAttr = token.title ? ` title="${escapeHtml(token.title)}"` : '';
    return `<a href="${escapeHtml(resolvedHref)}"${titleAttr}${extraAttrs}>${text}</a>`;
  };

  renderer.table = function (this, token: Tokens.Table): string {
    const headerCells = token.header
      .map((cell) => {
        const align = cell.align ? ` style="text-align:${cell.align}"` : '';
        return `<th${align}>${this.parser.parseInline(cell.tokens)}</th>`;
      })
      .join('');

    const bodyRows = token.rows
      .map((row) => {
        const cells = row
          .map((cell) => {
            const align = cell.align ? ` style="text-align:${cell.align}"` : '';
            return `<td${align}>${this.parser.parseInline(cell.tokens)}</td>`;
          })
          .join('');
        return `<tr>${cells}</tr>`;
      })
      .join('');

    return `<div class="article-table-wrap"><table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table></div>`;
  };

  instance.use({ renderer });

  const html = instance.parse(content, { async: false }) as string;

  const plainWords = content
    .replace(/```[\s\S]*?```/g, ' code ')
    .replace(/[#*_`[\]()>|]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wordCount = plainWords.length;
  const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 210));

  return {
    filename,
    title,
    slug,
    excerpt,
    date,
    categories: categories.length > 0 ? categories : ['Software Engineering'],
    tags,
    featured,
    draft,
    coverImage,
    coverAlt,
    readingTimeMinutes,
    wordCount,
    markdown: content,
    html,
    toc,
  };
}
