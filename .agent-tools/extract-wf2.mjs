import fs from 'fs'
const js = fs.readFileSync('d:/company/Portfolio/.agent-tools/webflow-page.js', 'utf8')
const id = '01a0db06-b915-6f41-329a-263a3d746adc'
const i = js.indexOf(id)
console.log('idx', i)
if (i >= 0) console.log(js.slice(Math.max(0, i - 200), i + 4000))

const ids = ['feedback-card', '_01', 'rotateY', '600vh', 'feedback-block']
for (const t of ids) {
  const j = js.indexOf(t)
  console.log(t, j)
}