import fs from 'fs'
const h = fs.readFileSync('d:/company/Portfolio/.agent-tools/dovv-home.html', 'utf8')
const i = h.indexOf('.peel-box')
console.log('index', i)
if (i >= 0) console.log(h.slice(i, i + 6000))