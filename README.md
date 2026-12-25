# aozaki.cc

Personal profile site for [Aozaki](https://aozaki.cc), built with a zero-framework Node static generator and deployed as a Cloudflare Worker.

## Structure

- `src/site.mjs` — profile metadata, bio tags, and link groups
- `src/styles.css` — semantic stylesheet (inlined into HTML at build time)
- `src/fonts/` — glyph-subsetted Overpass WOFF2 fonts
- `scripts/build.mjs` — static HTML builder (inlines CSS and FontAwesome 6 SVGs from `@iconify-json/fa6-*`, hashes fonts, copies `public/`)
- `public/` — static assets, Cloudflare `_headers`, `_redirects`, and `pubkey.txt`

## Commands

```bash
pnpm build   # build static site to dist/
pnpm dev     # build and serve locally via wrangler dev
pnpm deploy  # build and deploy to Cloudflare Workers
pnpm lint    # lint and format with ESLint
```

## License

Code released under the MIT License. Personal content and photography all rights reserved.
