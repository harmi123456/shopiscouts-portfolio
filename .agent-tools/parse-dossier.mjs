import fs from 'fs'
const h = fs.readFileSync('d:/company/Portfolio/.agent-tools/dossier.html', 'utf8')
const cssUrls = [...h.matchAll(/href="(https:\/\/[^"]+\.css[^"]*)"/g)].map((m) => m[1])
console.log('css', cssUrls)
const i = h.indexOf('feedback-section')
const end = h.indexOf('</section>', i) + 10
const chunk = h.slice(i, Math.min(end + 50000, i + 80000))
fs.writeFileSync('d:/company/Portfolio/.agent-tools/feedback-chunk.html', chunk)
console.log('chunk len', chunk.length)