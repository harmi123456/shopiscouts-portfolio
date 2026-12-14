import fs from 'fs'
const css = fs.readFileSync('d:/company/Portfolio/.agent-tools/dovv-index.css', 'utf8')
const key = 'mqob2q4p'
let pos = 0
while (true) {
  const i = css.indexOf(key, pos)
  if (i === -1) break
  console.log('\n--- at', i, '---\n')
  console.log(css.slice(Math.max(0, i - 80), i + 400))
  pos = i + key.length
}