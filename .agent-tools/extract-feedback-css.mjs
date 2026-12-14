import fs from 'fs'
const css = fs.readFileSync('d:/company/Portfolio/.agent-tools/dossier.css', 'utf8')
const keys = [
  'feedback',
  'marquee',
  'testimonial',
]
const rules = []
const re = /[^{}]+\{[^{}]*\}/g
let m
while ((m = re.exec(css))) {
  const rule = m[0]
  if (keys.some((k) => rule.toLowerCase().includes(k))) rules.push(rule)
}
fs.writeFileSync('d:/company/Portfolio/.agent-tools/feedback-rules.css', rules.join('\n\n'))
console.log('rules', rules.length, 'chars', rules.join('').length)