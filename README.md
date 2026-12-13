# Spandana's Tech Journal

> **Learning. Building. Sharing.**
> A personal technical journal built as a 100% static website with a Red Noir editorial design, GitHub Pages deployment, and code-free publishing via **Pages CMS**.

- **Target Repository:** `SpandanaTechBlog`
- **Public URL:** `https://madimispandana.github.io/SpandanaTechBlog/`
- **Hosting & CMS Cost:** $0 / free forever (GitHub Pages + Pages CMS + GitHub Actions, no backend or database)

---

## Project Structure

```text
SpandanaTechBlog/
├── .github/
│   └── workflows/
│       └── deploy.yml                  # Automated GitHub Pages build & deploy
├── .pages.yml                          # Pages CMS schema & media configuration
├── content/
│   ├── blog/                           # Published & draft Markdown articles
│   │   ├── understanding-dependency-injection.md
│   │   ├── designing-resilient-services-on-azure.md
│   │   ├── practical-rag-architecture-with-llms.md
│   │   └── why-static-sites-shine-for-technical-writing.md
│   └── categories/                     # CMS-managed category entries (one JSON file per category)
│       ├── ai-and-llms.json
│       ├── aspnet-core.json
│       └── sql.json
├── public/
│   └── assets/
│       └── images/                     # Cover images & CMS media uploads
├── scripts/
│   └── prerender.ts                    # Static HTML prerenderer, sitemap & robots generator
├── src/
│   ├── components/                     # Navbar, Footer, ArticleCard, SearchModal, CategoryFilterBar
│   ├── config/
│   │   └── site.ts                     # Site metadata, social links & base-path helpers
│   ├── lib/                            # Markdown parser, syntax highlighting, router, SEO helpers
│   ├── pages/                          # Home, All Articles, Categories, Category Detail, Article, About, 404
│   ├── types/                          # TypeScript interfaces
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

---

## Local Development & Build Commands

```bash
# Install dependencies
npm install

# Run local development server on http://localhost:3000
npm run dev

# Build static site for root path ("/")
npm run build

# Build static site with GitHub Pages base path ("/SpandanaTechBlog/")
npm run build:gh-pages

# Preview built static site locally
npm run preview
```

During `npm run build`, Vite compiles the assets and `scripts/prerender.ts` generates physical static HTML files for every route:
- `dist/index.html` (Homepage)
- `dist/articles/index.html` (All Articles & Search)
- `dist/categories/index.html` (Categories Directory)
- `dist/categories/<category-slug>/index.html` (Individual Category Pages)
- `dist/blog/<article-slug>/index.html` (Individual Article Pages with per-article SEO meta tags & JSON-LD)
- `dist/about/index.html` (About Page)
- `dist/404.html` (Fallback page)
- `dist/sitemap.xml`, `dist/robots.txt`, and `dist/.nojekyll`

---

## GitHub Pages Deployment Instructions

1. **Create or open the repository** named `SpandanaTechBlog` under your GitHub account (`madimispandana`).
2. **Push this project** to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Spandana's Tech Journal"
   git branch -M main
   git remote add origin https://github.com/madimispandana/SpandanaTechBlog.git
   git push -u origin main
   ```
3. **Enable GitHub Pages via GitHub Actions:**
   - Open your repository on GitHub.
   - Go to **Settings -> Pages**.
   - Under **Build and deployment -> Source**, select **GitHub Actions**.
4. **Verify deployment:**
   - Open the **Actions** tab and wait for the **Deploy Spandana's Tech Journal to GitHub Pages** workflow to finish (typically 1–2 minutes).
   - Visit `https://madimispandana.github.io/SpandanaTechBlog/`.

---

## Pages CMS Setup Instructions (Free, No-Code Publishing)

This project already includes a configured `.pages.yml` file at the repository root.

1. Go to [https://app.pagescms.org](https://app.pagescms.org) and click **Sign in with GitHub**.
2. Authorize Pages CMS and grant access to your `SpandanaTechBlog` repository.
3. Select the **`SpandanaTechBlog`** repository and the **`main`** branch inside Pages CMS.
4. Pages CMS will automatically detect `.pages.yml` and display these sections in the sidebar:
   - **Articles** (`content/blog`) — create, edit, feature, draft, or delete blog posts.
   - **Categories** (`content/categories`) — add, edit, or remove individual categories (each saved as its own JSON file). Any new category added here immediately appears in the **Categories** reference picker when creating or editing articles—no `.pages.yml` edits required.
   - **Media** (`public/assets/images`) — upload and reuse cover images or inline screenshots.

---

## How to Publish Your First Article Without Writing Code

1. Open [https://app.pagescms.org](https://app.pagescms.org) and select **`SpandanaTechBlog`**.
2. *(Optional)* To add a brand-new category first, open **Categories** in the sidebar, click **Add an entry**, enter **Category Name**, optional **URL Slug**, and **Description**, and click **Save**.
3. Click **Articles** in the sidebar, then click **Add an entry**.
4. Fill in the form fields:
   - **Title:** Your article headline (required).
   - **Custom URL Slug (Optional):** Leave blank to auto-generate from the title, or type a custom slug like `my-first-azure-app`.
   - **Short Introduction / Excerpt:** 1–2 sentences shown on article cards and search results (required).
   - **Publication Date:** Select the publish date.
   - **Categories:** Select one or more categories dynamically loaded from the **Categories** collection.
   - **Tags:** Add optional keywords for search.
   - **Featured Article:** Toggle on if you want it highlighted in the homepage **Featured Articles** section.
   - **Draft:** Keep off to publish immediately, or toggle on to save privately without displaying on the site.
   - **Cover Image (Optional):** Upload an image (16:9 recommended); Pages CMS stores it automatically in `public/assets/images/` and writes the `/assets/images/...` path for you.
   - **Cover Image Alt Text:** Short description of the image for accessibility.
   - **Article Body:** Write your post using the visual rich-text editor (headings, lists, code blocks, tables, links, blockquotes, and inline images).
4. Click **Save**.
5. Pages CMS commits the new Markdown file directly to `main`. GitHub Actions automatically rebuilds the site and publishes your new article page to `https://madimispandana.github.io/SpandanaTechBlog/blog/<slug>/` within 1–2 minutes.

---

## Manual Configuration Checklist

Before sharing your site publicly, review these quick items:

1. **Social Profile Links:** Open `src/config/site.ts` and replace the placeholder LinkedIn URL (`https://www.linkedin.com/in/your-linkedin-profile`) and confirm your GitHub profile URL (`https://github.com/madimispandana`).
2. **Sample Articles:** The 4 starter articles in `content/blog/` contain clearly marked placeholder technical content. You can delete or overwrite them directly inside Pages CMS once you connect your repository.
3. **GitHub Pages Source:** Ensure **Settings -> Pages -> Source** is set to **GitHub Actions** in your GitHub repository.
4. **Custom Domain (Optional):** If you later attach a custom domain to GitHub Pages, update `BASE_PATH` in `.github/workflows/deploy.yml` to `/` and update `productionUrl` in `src/config/site.ts`.
