import tailwindcss from '@tailwindcss/vite'
import { defineConfig, fontProviders } from 'astro/config'

export default defineConfig({
  vite: {
    plugins: [
      tailwindcss(),
    ],
  },
  outDir: 'dist',
  // Single page, so a separate stylesheet buys no cross-page caching and only
  // adds a render-blocking request in front of the avatar (the LCP element).
  build: {
    inlineStylesheets: 'always',
  },
  // Astro 7 defaults to 'jsx', which drops line-break whitespace between
  // inline elements and glues the icons to their labels.
  compressHTML: true,

  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Overpass',
      cssVariable: '--font-sans',
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/overpass-400-subset.woff2'],
            weight: 400,
            style: 'normal',
          },
          {
            src: ['./src/assets/fonts/overpass-800-subset.woff2'],
            weight: 800,
            style: 'normal',
          },
        ],
      },
    },
  ],
})
