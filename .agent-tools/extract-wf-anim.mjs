import fs from 'fs'
const h = fs.readFileSync('d:/company/Portfolio/.agent-tools/dossier.html', 'utf8')
const keys = ['01a0db06', 'feedback-card', 'feedback-loop']
for (const k of keys) {
  const i = h.indexOf(k)
  console.log(k, i)
}
const pageId = '699405435c2845bbf4837894'
const marker = `"${pageId}"`
let idx = h.indexOf(marker)
console.log('page marker', idx)
const script = h.slice(idx, idx + 80000)
const animStart = script.indexOf('"animations":')
if (animStart > -1) {
  const slice = script.slice(animStart, animStart + 120000)
  const fed = slice.match(/01a0db06[\s\S]{0,2500}/)
  console.log(fed?.[0]?.slice(0, 2000))
}