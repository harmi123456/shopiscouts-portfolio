const { execFileSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const root = __dirname
const video = path.join(root, 'ref-video.mp4')
const outDir = path.join(root, 'frames')
fs.mkdirSync(outDir, { recursive: true })

let ffmpeg
try {
  ffmpeg = require('ffmpeg-static')
} catch {
  console.error('install ffmpeg-static in portfolio root temporarily')
  process.exit(1)
}

const duration = 28
const step = 0.75
const times = []
for (let t = 0; t <= duration; t += step) times.push(t)

for (const t of times) {
  const i = Math.round(t / step)
  const name = `f${String(i).padStart(2, '0')}.jpg`
  try {
    execFileSync(
      ffmpeg,
      ['-ss', String(t), '-i', video, '-frames:v', '1', '-q:v', '2', path.join(outDir, name)],
      { stdio: 'ignore' },
    )
  } catch {
    //
  }
}
const files = fs.readdirSync(outDir).filter((f) => f.endsWith('.jpg')).sort()
console.log(JSON.stringify({ duration, step, count: files.length, outDir, files }))