#!/usr/bin/env node
/**
 * Génère `public/sitemap.xml` (et complète `public/robots.txt` avec la ligne
 * `Sitemap:`) à partir des routes publiques et des projets publiés renvoyés
 * par l'API. À exécuter au déploiement ou après publication de nouveaux projets.
 *
 * Usage :
 *   SITE_URL="https://portfolio.example.com" npm run seo:generate
 *
 * Variables :
 *   SITE_URL       URL publique du frontend (obligatoire, sans slash final)
 *   VITE_API_URL   URL de base de l'API (défaut : http://127.0.0.1:8000/api/v1)
 *   SITEMAP_OUTPUT Chemin de sortie alternatif (test) ; robots.txt n'est alors pas modifié
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const siteUrl = (process.env.SITE_URL ?? '').trim().replace(/\/+$/, '')
const apiUrl = (process.env.VITE_API_URL ?? 'http://127.0.0.1:8000/api/v1').trim().replace(/\/+$/, '')

if (!siteUrl) {
  console.error('SITE_URL est obligatoire (ex. : SITE_URL="https://portfolio.example.com" npm run seo:generate).')
  process.exit(1)
}

if (!/^https?:\/\//i.test(siteUrl)) {
  console.error('SITE_URL doit commencer par http:// ou https://.')
  process.exit(1)
}

const staticRoutes = [
  { path: '/', changefreq: 'monthly', priority: '1.0' },
  { path: '/a-propos', changefreq: 'monthly', priority: '0.8' },
  { path: '/competences', changefreq: 'monthly', priority: '0.7' },
  { path: '/experiences', changefreq: 'monthly', priority: '0.7' },
  { path: '/formations', changefreq: 'monthly', priority: '0.6' },
  { path: '/projets', changefreq: 'weekly', priority: '0.9' },
  { path: '/services', changefreq: 'monthly', priority: '0.8' },
  { path: '/contact', changefreq: 'yearly', priority: '0.6' },
]

const escapeXml = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

async function fetchPublishedProjects() {
  const slugs = []

  for (let page = 1; page <= 100; page += 1) {
    const response = await fetch(`${apiUrl}/projects?per_page=50&page=${page}`, {
      headers: { Accept: 'application/json' },
    })

    if (!response.ok) {
      throw new Error(`API ${response.status} sur /projects?page=${page}`)
    }

    const payload = await response.json()
    const items = Array.isArray(payload.data) ? payload.data : []

    for (const project of items) {
      if (project && typeof project.slug === 'string' && project.slug.length > 0) {
        slugs.push({
          slug: project.slug,
          lastmod: typeof project.published_at === 'string' ? project.published_at.slice(0, 10) : null,
        })
      }
    }

    const lastPage = Number(payload.meta?.last_page ?? 1)
    if (page >= lastPage || items.length === 0) {
      break
    }
  }

  return slugs
}

const today = new Date().toISOString().slice(0, 10)

let projects = []
try {
  projects = await fetchPublishedProjects()
} catch (error) {
  console.error(`Impossible de récupérer les projets publiés : ${error.message}`)
  process.exit(1)
}

const urls = [
  ...staticRoutes.map((route) => ({
    loc: route.path === '/' ? `${siteUrl}/` : `${siteUrl}${route.path}`,
    lastmod: today,
    changefreq: route.changefreq,
    priority: route.priority,
  })),
  ...projects.map((project) => ({
    loc: `${siteUrl}/projets/${encodeURIComponent(project.slug)}`,
    lastmod: project.lastmod,
    changefreq: 'monthly',
    priority: '0.7',
  })),
]

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((url) =>
    [
      '  <url>',
      `    <loc>${escapeXml(url.loc)}</loc>`,
      url.lastmod ? `    <lastmod>${escapeXml(url.lastmod)}</lastmod>` : null,
      `    <changefreq>${url.changefreq}</changefreq>`,
      `    <priority>${url.priority}</priority>`,
      '  </url>',
    ]
      .filter(Boolean)
      .join('\n'),
  ),
  '</urlset>',
  '',
].join('\n')

const here = dirname(fileURLToPath(import.meta.url))
const outputPath = process.env.SITEMAP_OUTPUT
  ? resolve(process.env.SITEMAP_OUTPUT)
  : resolve(here, '../public/sitemap.xml')

await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, xml, 'utf8')

if (!process.env.SITEMAP_OUTPUT) {
  const robotsPath = resolve(here, '../public/robots.txt')
  const robots = [
    '# Le tableau de bord d’administration ne doit jamais être indexé.',
    'User-agent: *',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n')
  await writeFile(robotsPath, robots, 'utf8')
}

console.log(`sitemap: ${urls.length} URL(s) écrite(s) dans ${outputPath}`)
