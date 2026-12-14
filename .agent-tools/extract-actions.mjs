import fs from 'fs'
const js = fs.readFileSync('d:/company/Portfolio/.agent-tools/webflow-page.js', 'utf8')

const markers = ['feedback-block', '7844d4be-7ea8', 'a-33-p', '"a-33":', '"a-16":', '"a-32":']
for (const m of markers) {
  const i = js.indexOf(m)
  console.log('\n===', m, 'at', i, '===')
  if (i >= 0) console.log(js.slice(i, i + 3500))
}

const fb = js.indexOf('feedback-block')
if (fb >= 0) console.log('\n\nfeedback-block context:\n', js.slice(fb - 500, fb + 4500))