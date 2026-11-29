# MDX Sitegen Solidbase

## Purpose
Static site generator converting MDX/Markdown to SolidJS website. GitHub Action or local CLI builds themed documentation sites for GitHub Pages, Cloudflare Pages, Firebase.

## Stack
- **Framework**: SolidJS 1.9 + SolidStart 1.1
- **Build**: Vinxi 0.5 → Nitro prerender → Static HTML/JS
- **Theme**: Solidbase 0.2 (Kobalte)
- **Content**: MDX/Markdown in `src/routes/*.mdx`
- **Config**: `_config.yml` (site metadata, theme, deployment)

## Architecture

### Build Flow
```
_config.yml → app.config.ts → Vinxi build → Nitro prerender → .output/public
                ↓
        Downloads theme from theme_upstream
                ↓
        Copies MDX files to src/routes/
                ↓
        SolidJS renders static HTML
```

### Key Files
- `_config.yml` - Site config, deployment targets, theme settings
- `app.config.ts` - Vinxi/Vite/Nitro config, theme wrapper, route discovery
- `src/routes/*.mdx` - Auto-discovered content files (slug = filename)
- `src/app.tsx` - Root component, imports global styles
- `src/entry-server.tsx` - SSR entry, HTML shell
- `src/entry-client.tsx` - Hydration entry

### Route Discovery
- Files in `src/routes/` auto-become routes
- Front matter parsed for metadata (title, description, order)
- Sidebar config in `_config.yml` overrides auto-discovery

## Commands

### Local Development
```bash
npm run dev              # Dev server at localhost:3000
npm run build            # Build to .output/public
npm run start            # Preview production build
npx serve .output/public # Static file server
```

### Remote Build (GitHub Action)
```bash
npx github:nikescar/mdx-sitegen-solidbase  # Downloads theme, builds, deploys
```

### Manual Build with Theme
```bash
# Download theme
wget -q https://github.com/nikescar/mdx-sitegen-solidbase/archive/refs/heads/main.tar.gz -O main.tar.gz
mkdir -p .solidbase
tar -xzf main.tar.gz --strip-components=1 -C .solidbase

# Run build script
cd .solidbase
bash ghworkflow.sh --src-path ../
```

## Deployment Targets

Configure via `_config.yml`:

### GitHub Pages
```yaml
deployment:
  provider: 'github-page'
  github_token: ${{ secrets.GITHUB_TOKEN }}
  github_repo: 'user/repo'
```

### Cloudflare Pages
```yaml
deployment:
  provider: 'cloudflare-pages'
  project: 'project-name'
  account_id: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
  cloudflare_pages_token: ${{ secrets.CLOUDFLARE_PAGES_TOKEN }}
```

### Firebase
```yaml
deployment:
  provider: 'firebase'
  project: 'project-id'
  service_account_key_text: ${{ secrets.FIREBASE_SERVICE_ACCOUNT_KEY }}
```

## Conventions

### MDX Front Matter
```yaml
---
title: Page Title
description: Page description for SEO
order: 1
---
```

### Theme Config Structure
```yaml
theme_config:
  social_links:
    gitHub: 'https://github.com/user/repo'
  nav:
    Docs: /docs
    Guide: /guide
  sidebar:
    - Docs:
      - Guide:
          "Getting Started": /getting-started
          Features: /features
```

### File Organization
```
src/routes/
  index.mdx           # Homepage
  getting-started.md  # Route: /getting-started
  docs/
    features.mdx      # Route: /docs/features
```

## Common Tasks

### Add New Page
1. Create `src/routes/page-name.mdx`
2. Add front matter (title, description)
3. Update `_config.yml` sidebar if needed
4. Build and preview

### Change Theme
1. Update `theme_upstream` in `_config.yml`
2. Rebuild (downloads new theme)

### Fix Build Errors
- Check Node version (requires >=22)
- Validate `_config.yml` with `npm run validate:yaml`
- Review front matter syntax in MDX files
- Clear build cache: `npm run clean`

### Debug Deployment
- GitHub Pages: Check `.github/workflows/vite.docs.yml` permissions
- Cloudflare: Verify `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_PAGES_TOKEN` secrets
- Firebase: Verify service account key base64 encoding

## CI/CD

### GitHub Actions Workflow
`.github/workflows/vite.docs.yml`:
1. Checkout repo
2. Download theme from `theme_upstream`
3. Run `ghworkflow.sh --src-path ../`
4. Script builds and deploys based on `_config.yml`

### Required Secrets
- `GITHUB_TOKEN` (auto-provided)
- `CLOUDFLARE_ACCOUNT_ID` (Cloudflare dashboard)
- `CLOUDFLARE_PAGES_TOKEN` (Cloudflare API tokens)
- `FIREBASE_SERVICE_ACCOUNT_KEY` (GCP service account JSON → base64)

## Troubleshooting

### "cp: cannot stat '..//.well-known': No such file or directory"
Non-critical warning. Create `.well-known/.gitkeep` if needed for domain verification.

### "Failed to automatically retrieve account IDs"
Wrangler needs `CLOUDFLARE_ACCOUNT_ID` env var. Add to GitHub secrets and workflow.

### Build succeeds but deployment fails
Check deployment provider secrets are set correctly. Review logs for auth errors.

### Styles not loading
- Check `basePath` in `app.config.ts` matches `site_url` pathname
- Verify font files in `public/fonts/` or proper CDN URLs
- Clear browser cache

## Development Notes

- Vinxi uses 3 routers: `ssr`, `client`, `server-fns`
- Nitro preset `github_pages` generates static site with proper routing
- Solidbase theme wraps SolidStart config via `createWithSolidBase()`
- Route metadata parsed from YAML front matter at build time
- Base path auto-set from `site_url` in production, `/` in dev
