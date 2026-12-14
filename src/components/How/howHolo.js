export function initHowHolo(root) {
  const targets = [...root.querySelectorAll('[data-holo]')].map((el) => {
    const svg = el.querySelector('svg')
  const vb = svg?.getAttribute('viewBox')?.split(' ').map(Number) ?? [0, 0, 100, 100]
    const [, , w, h] = vb
    return {
      el,
      w,
      h,
      foil: el.querySelector('[data-foil]'),
      shine: el.querySelector('[data-shine]'),
      x: 0.5,
      y: 0.5,
      visible: false,
    }
  })

  if (!targets.length) return () => {}

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const noHover = window.matchMedia('(hover: none)').matches
  const pointer = { x: -1, y: -1, active: false }

  const onPointerMove = (e) => {
    if (e.pointerType === 'mouse') {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    }
  }

  window.addEventListener('pointermove', onPointerMove)

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const item = targets.find((t) => t.el === entry.target)
      if (item) item.visible = entry.isIntersecting
    })
  })

  targets.forEach((t) => observer.observe(t.el))

  let frame = 0
  const tick = (time) => {
    for (const item of targets) {
      if (!item.visible) continue
      const box = item.el.getBoundingClientRect()
      let ax
      let ay
      if (pointer.active && !noHover) {
        ax = Math.min(1.5, Math.max(-0.5, (pointer.x - box.left) / box.width))
        ay = Math.min(1.5, Math.max(-0.5, (pointer.y - box.top) / box.height))
      } else {
        ax = 0.5 + Math.sin(time / 1600 + box.left / 200) * 0.6
        ay = 0.5 + Math.cos(time / 2100 + box.top / 200) * 0.6
      }
      item.x += (ax - item.x) * 0.08
      item.y += (ay - item.y) * 0.08
      const sx = (item.x - 0.5) * item.w * 0.9
      const sy = (item.y - 0.5) * item.h * 0.9
      if (item.foil) {
        item.foil.setAttribute('x1', String(-sx))
        item.foil.setAttribute('y1', String(-sy))
        item.foil.setAttribute('x2', String(item.w * 0.6 - sx))
        item.foil.setAttribute('y2', String(item.h * 0.6 - sy))
      }
      if (item.shine) {
        item.shine.setAttribute('cx', String(item.x * item.w))
        item.shine.setAttribute('cy', String(item.y * item.h))
      }
    }
    if (!reduced) frame = requestAnimationFrame(tick)
  }

  if (!reduced) frame = requestAnimationFrame(tick)

  return () => {
    window.removeEventListener('pointermove', onPointerMove)
    observer.disconnect()
    if (frame) cancelAnimationFrame(frame)
  }
}