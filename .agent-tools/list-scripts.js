import fs from 'fs'
const h = fs.readFileSync('d:/company/Portfolio/.agent-tools/dovv-home.html', 'utf8')
const scripts = [...h.matchAll(/src="([^"]+)"/g)].map((m) => m[1]).filter((s) => s.includes('_astro'))
console.log(scripts.join('\n'))