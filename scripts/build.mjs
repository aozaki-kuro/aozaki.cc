import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

import { bioRows, linkGroups, site } from '../src/site.mjs'

const require = createRequire(import.meta.url)
const root = resolve(import.meta.dirname, '..')
const distDir = join(root, 'dist')

const iconSets = {
  'fa6-solid': require('@iconify-json/fa6-solid/icons.json'),
  'fa6-brands': require('@iconify-json/fa6-brands/icons.json'),
}

const fontSpecs = [
  {
    file: 'overpass-400-subset.woff2',
    weight: 400,
    fallback: {
      family: 'Overpass fallback: Arial',
      local: 'Arial',
      sizeAdjust: '103.5216%',
      ascentOverride: '85.2962%',
      descentOverride: '36.9971%',
    },
  },
  {
    file: 'overpass-800-subset.woff2',
    weight: 800,
    fallback: {
      family: 'Overpass fallback: Arial Bold',
      local: 'Arial Bold',
      sizeAdjust: '96.1497%',
      ascentOverride: '91.8359%',
      descentOverride: '39.8337%',
    },
  },
]

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function minifyCss(css) {
  const strings = []
  return css
    .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\//g, (match) => {
      if (match.startsWith('/*'))
        return ''
      strings.push(match)
      return `\0${strings.length - 1}\0`
    })
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/;\}/g, '}')
    .trim()
    .replace(/\0(\d+)\0/g, (_, i) => strings[Number(i)])
}

function renderIcon(name) {
  const [prefix, iconName] = name.split(':')
  const set = iconSets[prefix]
  const icon = set?.icons[iconName]
  if (!icon)
    throw new Error(`Unknown icon: ${name}`)

  const width = icon.width ?? set.width ?? 512
  const height = icon.height ?? set.height ?? 512
  const widthEm = `${Number((width / height).toFixed(3))}em`
  return `<svg class="icon" width="${widthEm}" height="1em" viewBox="0 0 ${width} ${height}" aria-hidden="true">${icon.body}</svg>`
}

function emitFonts() {
  const outDir = join(distDir, 'fonts')
  mkdirSync(outDir, { recursive: true })

  return fontSpecs.map((spec) => {
    const buf = readFileSync(join(root, 'src/fonts', spec.file))
    const hash = createHash('sha256').update(buf).digest('hex').slice(0, 12)
    const outName = `overpass-${spec.weight}.${hash}.woff2`
    writeFileSync(join(outDir, outName), buf)
    return { ...spec, href: `/fonts/${outName}` }
  })
}

function buildFontCss(fonts) {
  const primary = fonts.map(
    f => `@font-face{font-family:Overpass;src:url("${f.href}") format("woff2");font-display:swap;font-weight:${f.weight};font-style:normal}`,
  )
  const fallbacks = fonts.map(
    ({ weight, fallback: fb }) =>
      `@font-face{font-family:"${fb.family}";src:local("${fb.local}");font-display:swap;font-weight:${weight};font-style:normal;size-adjust:${fb.sizeAdjust};ascent-override:${fb.ascentOverride};descent-override:${fb.descentOverride};line-gap-override:0%}`,
  )
  return [
    ...primary,
    ...fallbacks,
  ].join('')
}

function renderAnalytics() {
  const { src, siteId } = site.analytics
  return `<script>(()=>{const l=()=>{const s=document.createElement('script');s.src='${src}';s.dataset.siteId='${siteId}';s.async=true;document.head.appendChild(s)};document.readyState==='complete'?l():window.addEventListener('load',l,{once:true})})()</script>`
}

function renderFooter() {
  const year = new Date().getFullYear()
  return `<footer class="footer"><span>Built by ${escapeHtml(site.name)}</span> <span class="footer-dot" aria-hidden="true">·</span> <span>© ${site.sinceYear} - ${year}</span></footer>`
}

function renderDocument({ title, headExtra, main, fonts, css }) {
  const preloads = fonts
    .map(f => `<link rel="preload" href="${f.href}" as="font" type="font/woff2" crossorigin>`)
    .join('')

  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="UTF-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
    '<meta name="color-scheme" content="light dark">',
    '<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">',
    '<meta name="theme-color" content="#171717" media="(prefers-color-scheme: dark)">',
    `<title>${escapeHtml(title)}</title>`,
    headExtra,
    preloads,
    renderAnalytics(),
    `<style>${css}</style>`,
    '</head>',
    '<body>',
    '<div aria-hidden="true" class="gallery-grid"></div>',
    '<div aria-hidden="true" class="gallery-veil"></div>',
    main,
    renderFooter(),
    '</body>',
    '</html>',
  ].join('')
}

function renderHome(ctx) {
  const { name, description, url, twitterHandle, twitterCard, avatar } = site
  const headExtra = [
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<meta name="application-name" content="${escapeHtml(name)}">`,
    `<meta property="og:title" content="${escapeHtml(name)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(url)}">`,
    `<meta property="og:site_name" content="${escapeHtml(name)}">`,
    `<meta property="og:image" content="${escapeHtml(twitterCard)}">`,
    '<meta property="og:type" content="website">',
    '<meta name="twitter:card" content="summary">',
    `<meta name="twitter:site" content="${escapeHtml(twitterHandle)}">`,
    `<meta name="twitter:title" content="${escapeHtml(name)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(twitterCard)}">`,
    `<link rel="canonical" href="${escapeHtml(url)}">`,
    '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
    '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
    '<link rel="icon" href="/favicon.ico">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    '<link rel="apple-touch-icon" href="/android-chrome-192x192.png" sizes="192x192" type="image/png">',
  ].join('')

  const bioHtml = bioRows
    .map((row) => {
      const items = row
        .map(item => `<span class="bio-item">${renderIcon(item.icon)}<span>${escapeHtml(item.label)}</span></span>`)
        .join('<span class="sep" aria-hidden="true">/</span>')
      return `<p class="bio-row">${items}</p>`
    })
    .join('')

  const linksHtml = linkGroups
    .map((group) => {
      const rowClass = group.primary ? 'link-row link-row-primary' : 'link-row'
      const anchors = group.items
        .map((item) => {
          const attrs = [
            `href="${escapeHtml(item.href)}"`,
            item.external ? 'target="_blank"' : '',
            item.rel
              ? `rel="${escapeHtml(item.rel)}"`
              : '',
            `class="${item.featured ? 'link link-featured' : 'link'}"`,
          ].filter(Boolean).join(' ')
          return `<a ${attrs}>${renderIcon(item.icon)}<span>${escapeHtml(item.name)}</span></a>`
        })
        .join('')
      return `<div class="${rowClass}">${anchors}</div>`
    })
    .join('')

  const main = [
    '<main class="main profile">',
    `<div class="avatar-wrap"><img class="avatar-frame" src="${escapeHtml(avatar.src)}" srcset="${escapeHtml(avatar.srcset)}" alt="${escapeHtml(avatar.alt)}" width="${avatar.width}" height="${avatar.height}" loading="eager" fetchpriority="high" decoding="async"></div>`,
    `<h1 class="title"><span class="bracket" aria-hidden="true">[</span> ${escapeHtml(name)} <span class="bracket" aria-hidden="true">]</span></h1>`,
    `<div class="bio">${bioHtml}</div>`,
    '<div aria-hidden="true" class="fade-divider"></div>',
    `<nav aria-label="Links" class="links">${linksHtml}</nav>`,
    '</main>',
  ].join('')

  return renderDocument({ ...ctx, title: name, headExtra, main })
}

function renderNotFound(ctx) {
  const headExtra = [
    '<meta name="robots" content="noindex">',
    '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
    '<link rel="icon" href="/favicon.ico">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  ].join('')

  const main = [
    '<main class="main not-found">',
    '<h1 class="title"><span class="bracket" aria-hidden="true">[</span> 404 <span class="bracket" aria-hidden="true">]</span></h1>',
    '<p class="not-found-desc">This page doesn\'t exist.</p>',
    `<a href="/" class="link link-featured link-back">Back to ${escapeHtml(site.name)}</a>`,
    '</main>',
  ].join('')

  return renderDocument({
    ...ctx,
    title: `404 · ${site.name}`,
    headExtra,
    main,
  })
}

rmSync(distDir, { recursive: true, force: true })
mkdirSync(distDir, { recursive: true })
cpSync(join(root, 'public'), distDir, { recursive: true })

const fonts = emitFonts()
const rawCss = readFileSync(join(root, 'src/styles.css'), 'utf8')
const css = buildFontCss(fonts) + minifyCss(rawCss)

writeFileSync(join(distDir, 'index.html'), renderHome({ fonts, css }))
writeFileSync(join(distDir, '404.html'), renderNotFound({ fonts, css }))
