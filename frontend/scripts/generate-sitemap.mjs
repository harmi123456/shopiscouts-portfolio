import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CASE_STUDY_SLUGS } from '../src/caseStudies/caseStudyData.js'
import { SITE_URL } from '../src/seo/siteUrl.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const publicDir = join(__dirname, '..', 'public')
const outPath = join(publicDir, 'sitemap.xml')

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function absoluteUrl(pathname) {
  const base = SITE_URL.replace(/\/$/, '')
  if (pathname === '/' || pathname === '') return `${base}/`
  const segment = pathname.startsWith('/') ? pathname : `/${pathname}`
  return `${base}${segment}`
}

/** Public indexable routes only (no redirects, hash URLs, or 404). */
function collectPublicPaths() {
  const paths = ['/']
  for (const slug of CASE_STUDY_SLUGS) {
    paths.push(`/work/${slug}`)
  }
  return [...new Set(paths)]
}

const paths = collectPublicPaths()
const urlEntries = paths
  .map((path) => `  <url>\n    <loc>${escapeXml(absoluteUrl(path))}</loc>\n  </url>`)
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>
`

writeFileSync(outPath, xml, 'utf8')
console.log(`Wrote sitemap (${paths.length} URLs) → ${outPath}`)