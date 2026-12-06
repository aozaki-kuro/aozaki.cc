# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture

Personal profile site — purely static, deployed as a Cloudflare Worker (serving assets from `dist/`).

## Tooling Notes

- Tailwind v4 is configured as a Vite plugin — no `tailwind.config.*` file exists; `src/styles/globals.css` imports `tailwindcss/theme.css` and `tailwindcss/utilities.css` with `source('../')` (skipping `preflight.css`) so unused form/table resets and non-`src/` token matches stay out of the inlined stylesheet. Semantic CSS variables follow `prefers-color-scheme` (`#ffffff` light / `#171717` dark, champagne-gold accent, pure-CSS dashed `gallery-grid`) aligned with `blog.aozaki.cc`, paired with `color-scheme: light dark` and media-scoped `theme-color` tags to prevent reload flash
- The 404 page is `src/pages/404.astro`, served through `assets.not_found_handling: "404-page"` in `wrangler.jsonc` — without that setting Workers answers unmatched paths with an empty body
- The avatar ships as `avatar-120.webp` (1x) and `avatar-240.webp` (2x, stripped of EXIF/ICCP metadata), chosen by `srcset` in `Main.astro`; `/images/*` is cached for a day, so replace a photo under a new filename rather than overwriting it, or visitors keep the old one for up to 24h (legacy `avatar.webp` is kept during the cache transition)
- `src/assets/fonts/overpass-{400,800}-subset.woff2` are glyph-subsetted copies of `@fontsource/overpass` (400 covers all body copy + digits `0-9` + `©·`; 800 covers `[ Aozaki ]` and `[ 404 ]`). When adding new text that uses characters outside the subset, regenerate with `uvx --from 'fonttools[woff]' pyftsubset` from `node_modules/@fontsource/overpass/files/overpass-latin-{400,800}-normal.woff2`
- `src/components/Icon.astro` reads SVGs directly from `@iconify-json/fa6-{solid,brands}` at build time instead of `astro-icon`, avoiding per-icon `<symbol>`/`<use>` wrappers
- `src/components/Analytics.astro` injects `https://sight.aozaki.cc/api/script.js` after `window.load` so the third-party TLS handshake never competes with first paint, LCP, or `load`
- `public/_headers` omits `no-transform` on `/*` so Cloudflare serves Brotli/Gzip-compressed HTML, and uses `Cache-Control: public, max-age=300, stale-while-revalidate=86400` for instant repeat visits; disable zone-level JavaScript Detections in the Cloudflare dashboard to prevent `/cdn-cgi/challenge-platform` injection
- `_headers` comma-joins a header set by several matching rules instead of overriding it; a more specific block must detach it with `! Cache-Control` before setting its own value, or assets end up with contradictory `max-age`s
- Keep `typescript` on 6.x: typescript-eslint and `astro check` reject TS 7.0 (ESLint can't even load its config). Revisit once typescript-eslint supports TS ≥7.1. `renovate.json` caps it with `allowedVersions: "<7"`; drop that rule when lifting the pin
- `compressHTML: true` in `astro.config.ts` restores pre-v7 whitespace handling; Astro 7's default `'jsx'` strips line-break whitespace between inline elements, so every icon/label pair split across lines in `Main.astro` loses its space
- `pnpm-workspace.yaml` settings (`trustPolicy`, `minimumReleaseAgeExcludePrune`, `shellEmulator`) are enforced by `@antfu/eslint-config` ≥9; use `npx eslint . --fix` rather than editing by hand
- The pnpm policy mirrors the sibling `commission-index` repo: `trustPolicyIgnoreAfter` limits the trust check to packages published in the last 2 weeks, and `tinyexec` (pulled in by `@antfu/eslint-config`) is excluded as a known cross-major provenance false positive
- `packageManager` pins pnpm; pnpm 12 records it as a separate first YAML document in `pnpm-lock.yaml`, so keep that block when the lockfile changes and recheck with `pnpm install --frozen-lockfile`
