import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadEnv } from 'vite'

const env = loadEnv('production', process.cwd(), 'VITE_')
const configuredUrl = process.env.VITE_SITE_URL || env.VITE_SITE_URL

if (!configuredUrl) {
  console.warn('VITE_SITE_URL is not configured; sitemap.xml was not generated.')
  process.exit(0)
}

const siteUrl = new URL(configuredUrl)
if (!['http:', 'https:'].includes(siteUrl.protocol)) {
  throw new Error('VITE_SITE_URL must use http or https.')
}

const routes = ['/', '/photography', '/videography', '/magazines', '/articles', '/about', '/contact']
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...routes.map((route) => `  <url><loc>${new URL(route, siteUrl).href}</loc></url>`),
  '</urlset>',
  '',
].join('\n')

const robots = [
  'User-agent: *',
  'Allow: /',
  `Sitemap: ${new URL('/sitemap.xml', siteUrl).href}`,
  '',
].join('\n')

writeFileSync(resolve('dist/sitemap.xml'), sitemap)
writeFileSync(resolve('dist/robots.txt'), robots)