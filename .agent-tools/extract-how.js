import fs from 'fs'
const h = fs.readFileSync('d:/company/Portfolio/.agent-tools/dovv-home.html', 'utf8')
const start = h.indexOf('class="how"')
console.log('start', start)
const slice = h.slice(start - 30, start + 25000)
const end = slice.indexOf('</section>') + 10
console.log(slice.slice(0, end))