/**
 * Topographic contour canvas — ported from fledge.dk (routes bundle, fn i(canvas)).
 * 3D value noise + marching squares, pointer-reactive bulge, olive accent band.
 */

const LINE_GREY = '#6E6F68'
const LINE_OLIVE = '#7E9431'
const CELL = 14
const LEVEL_MIN = 0.18
const LEVEL_COUNT = 12
const LEVEL_STEP = (0.95 - LEVEL_MIN) / (LEVEL_COUNT - 1)
const TIME_SCALE = 1 / 420
const LABEL_LEVELS = []

function hash3(x, y, z) {
  let h = (Math.imul(x, 668265263) ^ Math.imul(y, 374761393) ^ Math.imul(z, 2654435761)) | 0
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  h = Math.imul(h ^ (h >>> 13), 3266489909)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

function fade(t) {
  return t * t * t * (t * (t * 6 - 15) + 10)
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function noise3(x, y, z) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const xf = fade(x - xi)
  const yf = fade(y - yi)
  const zf = fade(z - zi)

  const n000 = hash3(xi, yi, zi)
  const n100 = hash3(xi + 1, yi, zi)
  const n010 = hash3(xi, yi + 1, zi)
  const n110 = hash3(xi + 1, yi + 1, zi)
  const n001 = hash3(xi, yi, zi + 1)
  const n101 = hash3(xi + 1, yi, zi + 1)
  const n011 = hash3(xi, yi + 1, zi + 1)
  const n111 = hash3(xi + 1, yi + 1, zi + 1)

  const x00 = lerp(n000, n100, xf)
  const x10 = lerp(n010, n110, xf)
  const x01 = lerp(n001, n101, xf)
  const x11 = lerp(n011, n111, xf)
  const y0 = lerp(x00, x10, yf)
  const y1 = lerp(x01, x11, yf)
  return lerp(y0, y1, zf)
}

function fractalNoise(x, y, z) {
  const a = noise3(x, y, z)
  const b = noise3(x * 2.02, y * 2.02, z * 1.7)
  const c = noise3(x * 4.05, y * 4.05, z * 2.6)
  return (a + b * 0.5 + c * 0.25) / 1.75
}

function angleLerp(a, b, t) {
  let d = b - a
  if (d > Math.PI / 2) d -= Math.PI
  if (d < -Math.PI / 2) d += Math.PI
  return a + d * t
}

function segment(path, x1, y1, x2, y2, label) {
  path.moveTo(x1, y1)
  path.lineTo(x2, y2)
  if (!label) return
  const mx = (x1 + x2) * 0.5
  const my = (y1 + y2) * 0.5
  const dx = mx - label.x
  const dy = my - label.y
  const dist = dx * dx + dy * dy
  if (dist < label.bestD) {
    label.bestD = dist
    label.bx = mx
    label.by = my
    let ang = Math.atan2(y2 - y1, x2 - x1)
    if (ang > Math.PI / 2) ang -= Math.PI
    if (ang < -Math.PI / 2) ang += Math.PI
    label.bang = ang
  }
}

export function initFledgeTopoCanvas(canvas, eventRoot) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}

  const root = eventRoot || canvas.parentElement || canvas
  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const seedX = Math.random() * 4096
  const seedY = Math.random() * 4096
  const seedZ = Math.random() * 4096

  const labels = LABEL_LEVELS.map((level, idx) => ({
    level,
    text: String(100 + level * 20),
    x: 0,
    y: 0,
    ang: 0,
    alpha: 0,
    bestD: Infinity,
    bx: 0,
    by: 0,
    bang: 0,
    fx: idx ? 0.74 : 0.24,
    fy: idx ? 0.3 : 0.7,
  }))

  let width = 0
  let height = 0
  let gridW = 0
  let gridH = 0
  let grid = new Float32Array(0)
  let scrollShift = 0

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.max(1, Math.round(width * dpr))
    canvas.height = Math.max(1, Math.round(height * dpr))
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    gridW = Math.ceil(width / CELL) + 1
    gridH = Math.ceil(height / CELL) + 1
    if (grid.length !== gridW * gridH) grid = new Float32Array(gridW * gridH)
    for (const label of labels) {
      label.x = Math.min(label.x, width)
      label.y = Math.min(label.y, height)
    }
  }

  const fillGrid = (time, pointerStrength, px, py) => {
    const z = seedZ + time * 0.05 + scrollShift
    let i = 0
    for (let row = 0; row < gridH; row += 1) {
      const y = row * CELL
      const ny = seedY + y * TIME_SCALE
      for (let col = 0; col < gridW; col += 1, i += 1) {
        const x = col * CELL
        const nx = seedX + x * TIME_SCALE
        let v = 0.5 + (fractalNoise(nx, ny, z) - 0.5) * 1.55
        if (pointerStrength !== 0) {
          const dx = x - px
          const dy = y - py
          const d2 = dx * dx + dy * dy
          if (d2 < 65025) {
            v += pointerStrength * Math.exp(-d2 * 6.920415224913495e-20)
          }
        }
        grid[i] = v
      }
    }
  }

  const draw = (dt, instant) => {
    ctx.clearRect(0, 0, width, height)
    const paths = Array.from({ length: LEVEL_COUNT }, () => new Path2D())
    for (const label of labels) label.bestD = Infinity

    const at = (row, col) => grid[row * gridW + col]

    for (let row = 0; row < gridH - 1; row += 1) {
      const y0 = row * CELL
      const y1 = y0 + CELL
      let base = row * gridW
      for (let col = 0; col < gridW - 1; col += 1, base += 1) {
        const v0 = at(row, col)
        const v1 = at(row, col + 1)
        const v2 = at(row + 1, col + 1)
        const v3 = at(row + 1, col)
        let minV = v0 < v1 ? v0 : v1
        let maxV = v0 > v1 ? v0 : v1
        if (v2 < minV) minV = v2
        else if (v2 > maxV) maxV = v2
        if (v3 < minV) minV = v3
        else if (v3 > maxV) maxV = v3

        let startLevel = Math.floor((minV - LEVEL_MIN) / LEVEL_STEP) + 1
        let endLevel = Math.ceil((maxV - LEVEL_MIN) / LEVEL_STEP) - 1
        if (startLevel < 0) startLevel = 0
        if (endLevel > LEVEL_COUNT - 1) endLevel = LEVEL_COUNT - 1
        if (startLevel > endLevel) continue

        const x0 = col * CELL
        const x1 = x0 + CELL

        for (let level = startLevel; level <= endLevel; level += 1) {
          const threshold = LEVEL_MIN + level * LEVEL_STEP
          let idx = 0
          if (v0 > threshold) idx |= 8
          if (v1 > threshold) idx |= 4
          if (v2 > threshold) idx |= 2
          if (v3 > threshold) idx |= 1
          if (idx === 0 || idx === 15) continue

          const path = paths[level]
          const label =
            level === labels[0]?.level
              ? labels[0]
              : level === labels[1]?.level
                ? labels[1]
                : null

          const edge = (a, b, pa, pb) => {
            const d = b - a
            if (Math.abs(d) < 1e-6) return pa
            return pa + (CELL * (threshold - a)) / d
          }
          const top = edge(v0, v1, x0, x1)
          const right = edge(v1, v2, y0, y1)
          const bottom = edge(v3, v2, x0, x1)
          const left = edge(v0, v3, y0, y1)

          const amb = (v0 + v1 + v2 + v3) * 0.25 > threshold

          switch (idx) {
            case 1:
              segment(path, bottom, y1, left, y0, label)
              break
            case 2:
              segment(path, left, y0, top, y1, label)
              break
            case 3:
              segment(path, bottom, y1, top, y1, label)
              break
            case 4:
              segment(path, right, y0, top, y1, label)
              break
            case 5:
              if (amb) {
                segment(path, right, y0, bottom, y1, label)
                segment(path, left, y0, top, y1, label)
              } else {
                segment(path, right, y0, top, y1, label)
                segment(path, bottom, y1, left, y0, label)
              }
              break
            case 6:
              segment(path, right, y0, bottom, y1, label)
              break
            case 7:
              segment(path, right, y0, left, y0, label)
              break
            case 8:
              segment(path, top, y1, right, y0, label)
              break
            case 9:
              segment(path, top, y1, left, y0, label)
              break
            case 10:
              if (amb) {
                segment(path, top, y1, right, y0, label)
                segment(path, bottom, y1, left, y0, label)
              } else {
                segment(path, top, y1, left, y0, label)
                segment(path, right, y0, bottom, y1, label)
              }
              break
            case 11:
              segment(path, top, y1, bottom, y1, label)
              break
            case 12:
              segment(path, bottom, y1, right, y0, label)
              break
            case 13:
              segment(path, left, y0, right, y0, label)
              break
            case 14:
              segment(path, top, y1, bottom, y1, label)
              break
            default:
              break
          }
        }
      }
    }

    ctx.lineWidth = 1
    ctx.lineCap = 'round'
    for (let level = 0; level < LEVEL_COUNT; level += 1) {
      if (level === 7) {
        ctx.strokeStyle = LINE_OLIVE
        ctx.globalAlpha = 0.9
      } else if (level % 5 === 0) {
        ctx.strokeStyle = LINE_GREY
        ctx.globalAlpha = 0.42
      } else {
        ctx.strokeStyle = LINE_GREY
        ctx.globalAlpha = 0.15
      }
      ctx.stroke(paths[level])
    }
    ctx.globalAlpha = 1

    if (labels.length) {
      ctx.font = '400 10px "JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.lineJoin = 'round'
      for (const label of labels) {
        const hit = label.bestD < Infinity
        if (instant) {
          if (!hit) continue
          label.x = label.bx
          label.y = label.by
          label.ang = label.bang
          label.alpha = 1
        } else {
          const ease = 1 - Math.exp(-4 * dt)
          if (hit) {
            label.x += (label.bx - label.x) * ease
            label.y += (label.by - label.y) * ease
            label.ang = angleLerp(label.ang, label.bang, ease)
          }
          label.alpha += (+!!hit - label.alpha) * ease
        }
        if (label.alpha < 0.02) continue
        ctx.save()
        ctx.translate(label.x, label.y)
        ctx.rotate(label.ang)
        ctx.globalAlpha = label.alpha
        ctx.strokeStyle = '#111210'
        ctx.lineWidth = 5
        ctx.strokeText(label.text, 0, 0)
        ctx.fillStyle = LINE_GREY
        ctx.globalAlpha = label.alpha * 0.6
        ctx.fillText(label.text, 0, 0)
        ctx.restore()
      }
    }
    ctx.globalAlpha = 1
  }

  const syncScroll = () => {
    const rect = root.getBoundingClientRect()
    scrollShift = Math.max(0, -rect.top) * 0.0018
  }

  resize()
  syncScroll()

  const paintStatic = () => {
    resize()
    fillGrid(0, 0, 0, 0)
    draw(0, true)
  }

  let resizeTimer = 0
  const onResize = () => {
    clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(paintStatic, 120)
  }

  window.addEventListener('resize', onResize)

  let ro = null
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(onResize)
    ro.observe(canvas)
  }

  if (reduced) {
    paintStatic()
    return () => {
      window.removeEventListener('resize', onResize)
      clearTimeout(resizeTimer)
      ro?.disconnect()
    }
  }

  const pointer = { x: width * 0.5, y: height * 0.5 }
  const smooth = { x: pointer.x, y: pointer.y }
  let pointerOn = 0
  let pointerSign = 1
  let pointerSmooth = 0
  let resetTimer = 0
  let time = 0
  let raf = 0
  let lastTs = 0

  const onMove = (e) => {
    const rect = canvas.getBoundingClientRect()
    pointer.x = e.clientX - rect.left
    pointer.y = e.clientY - rect.top
    pointerOn = 1
  }
  const onLeave = () => {
    pointerOn = 0
  }
  const onDown = (e) => {
    const rect = canvas.getBoundingClientRect()
    pointer.x = e.clientX - rect.left
    pointer.y = e.clientY - rect.top
    pointerOn = 1
    pointerSign = -1
    clearTimeout(resetTimer)
    resetTimer = window.setTimeout(() => {
      pointerSign = 1
    }, 2600)
  }

  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerleave', onLeave)
  root.addEventListener('pointerdown', onDown)
  window.addEventListener('scroll', syncScroll, { passive: true })

  const frame = (ts) => {
    raf = requestAnimationFrame(frame)
    if (!lastTs) lastTs = ts
    const dt = Math.min((ts - lastTs) / 1000, 0.1)
    lastTs = ts
    time += dt

    const target = pointerOn * pointerSign
    const snap = Math.abs(target) > Math.abs(pointerSmooth) ? 6.5 : 2.2
    pointerSmooth += (target - pointerSmooth) * (1 - Math.exp(-snap * dt))
    const follow = 1 - Math.exp(-10 * dt)
    smooth.x += (pointer.x - smooth.x) * follow
    smooth.y += (pointer.y - smooth.y) * follow

    syncScroll()
    fillGrid(time, pointerSmooth * 0.55, smooth.x, smooth.y)
    draw(dt, false)
  }

  paintStatic()

  let io = null
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !raf) {
        lastTs = 0
        raf = requestAnimationFrame(frame)
      } else if (!entry.isIntersecting && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    })
    io.observe(root)
  } else {
    raf = requestAnimationFrame(frame)
  }

  return () => {
    window.removeEventListener('resize', onResize)
    window.removeEventListener('scroll', syncScroll)
    clearTimeout(resizeTimer)
    clearTimeout(resetTimer)
    ro?.disconnect()
    root.removeEventListener('pointermove', onMove)
    root.removeEventListener('pointerleave', onLeave)
    root.removeEventListener('pointerdown', onDown)
    if (raf) cancelAnimationFrame(raf)
    io?.disconnect()
  }
}