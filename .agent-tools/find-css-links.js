import fs from 'fs'
const h = fs.readFileSync('d:/company/Portfolio/.agent-tools/dovv-home.html', 'utf8')
const links = [...h.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)].map((m) => m[1])
console.log([...new Set(links)].join('\n'))