import fs from 'fs'
import opentype from 'opentype.js'
import { fileURLToPath } from 'url'
import path from 'path'

const here = path.dirname(fileURLToPath(import.meta.url))
const font = opentype.parse(fs.readFileSync(path.join(here, 'UnifrakturMaguntia-Regular.ttf')))
const text = 'JAY'
const outFile = 'jay-gradient-tlo.svg'
const vW = 1920
const vH = 622
const TARGET_H = 738.6339721679688
const TARGET_BOTTOM = 621.3839721679688
const VCX = 960

function measure(fontSize, track, xShift, yBase) {
  const em = fontSize / font.unitsPerEm
  const advances = []
  let total = 0
  for (const ch of text) {
    const w = font.charToGlyph(ch).advanceWidth * em * track
    advances.push(w)
    total += w
  }
  let x = (vW - total) / 2 + xShift
  let x1 = Infinity
  let y1 = Infinity
  let x2 = -Infinity
  let y2 = -Infinity
  const items = []
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    const p = font.getPath(ch, x, yBase, fontSize)
    const b = p.getBoundingBox()
    x1 = Math.min(x1, b.x1)
    y1 = Math.min(y1, b.y1)
    x2 = Math.max(x2, b.x2)
    y2 = Math.max(y2, b.y2)
    items.push(p.toPathData(2))
    x += advances[i]
  }
  return { items, x1, y1, x2, y2, w: x2 - x1, h: y2 - y1 }
}

let fontSize = 420
let track = 1
for (let n = 0; n < 24; n++) {
  const probe = measure(fontSize, track, 0, 0)
  fontSize *= TARGET_H / probe.h
}
const boot = measure(fontSize, track, 0, 0)
const yBase = TARGET_BOTTOM - boot.y2
let laid = measure(fontSize, track, 0, yBase)
const dx = VCX - (laid.x1 + laid.w / 2)
laid = measure(fontSize, track, dx, yBase)

const svg = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  `<svg width="${vW}" height="${vH}" viewBox="0 0 ${vW} ${vH}" fill="none" xmlns="http://www.w3.org/2000/svg">`,
  ...laid.items.map((d) => `<path d="${d}" fill="white"/>`),
  '</svg>',
].join('\n')
const out = path.join(here, '..', 'public', 'assets', 'melon-hero', outFile)
fs.writeFileSync(out, svg)