/**
 * Port of Cheese Design ai.cheesedesign.kr `.bg.waves-on` canvas (chunk 168).
 * Scoped to Contact V2 — low-res canvas, layered sine waves, optional blur.
 */

/* Soft light-green tonal stack (brand #93be4a family), same motion as reference */
const LAYERS = [
  { rgb: [200, 235, 160], base: 0.74, amp: 0.07, k: 1.3, sp: 0.22, ph: 0, a: 0.34 },
  { rgb: [168, 210, 118], base: 0.79, amp: 0.08, k: 1, sp: -0.17, ph: 1.7, a: 0.32 },
  { rgb: [212, 236, 168], base: 0.85, amp: 0.06, k: 1.9, sp: 0.29, ph: 3.1, a: 0.3 },
  { rgb: [147, 190, 74], base: 0.9, amp: 0.05, k: 1.5, sp: -0.24, ph: 4.4, a: 0.28 },
]

function boxBlur(pixels, tmp, w, h) {
  const pass = (src, dst, rw, rh, stride, step) => {
    for (let y = 0; y < rh; y += 1) {
      const row = y * step
      for (let ch = 0; ch < 4; ch += 1) {
        let sum = 0
        for (let k = -3; k <= 3; k += 1) {
          sum += src[row + Math.min(rw - 1, Math.max(0, k)) * stride + ch]
        }
        for (let x = 0; x < rw; x += 1) {
          const idx = row + x * stride + ch
          dst[idx] = sum / 7
          sum += src[row + Math.min(rw - 1, x + 4) * stride + ch]
          sum -= src[row + Math.max(0, x - 3) * stride + ch]
        }
      }
    }
  }
  for (let i = 0; i < 3; i += 1) {
    pass(pixels, tmp, w, h, 4, 4 * w)
    pass(tmp, pixels, h, w, 4 * w, 4)
  }
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {HTMLElement} root Host `.contact-v2__waves-on`
 */
export function mountContactV2Waves(canvas, root) {
  if (!canvas || !root) return { destroy: () => {}, setActive: () => {} }

  const supportsFilter = 'filter' in CanvasRenderingContext2D.prototype
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const coarse = window.matchMedia('(hover: none) and (pointer: coarse)').matches

  if (supportsFilter) canvas.classList.add('is-cblur')

  const ctx = canvas.getContext('2d', supportsFilter ? undefined : { willReadFrequently: true })
  if (!ctx) return { destroy: () => {}, setActive: () => {} }

  let cw = 0
  let ch = 0
  let lastWinW = 0
  let lastWinH = 0
  let raf = 0
  let active = true
  let started = false
  let t0 = performance.now()
  let lastFrame = 0
  let blurSrc = null
  let blurTmp = null

  const resize = () => {
    const rect = root.getBoundingClientRect()
    const w = Math.max(1, Math.round(rect.width))
    const h = Math.max(1, Math.round(rect.height))
    if (lastWinW === w && lastWinH && Math.abs(h - lastWinH) < 160) return
    lastWinW = w
    lastWinH = h
    cw = Math.max(2, Math.ceil(w / 6))
    ch = Math.max(2, Math.ceil(h / 6))
    canvas.width = cw
    canvas.height = ch
  }

  const drawStatic = () => {
    resize()
    const f = 0
    ctx.clearRect(0, 0, cw, ch)
    ctx.globalCompositeOperation = 'lighter'
    if (supportsFilter) ctx.filter = 'blur(3.67px)'
    LAYERS.forEach((layer) => {
      const drift = Math.sin(0.35 * f + layer.ph) * ch * 0.03
      const baseY = ch * layer.base + drift
      ctx.beginPath()
      ctx.moveTo(0, ch)
      for (let x = 0; x <= cw; x += 2) {
        const u = x / cw
        const y =
          baseY +
          Math.sin(u * Math.PI * 2 * layer.k + f * layer.sp * 2 + layer.ph) * ch * layer.amp +
          Math.sin(u * Math.PI * 2 * (0.53 * layer.k) - f * layer.sp * 1.3 + 2 * layer.ph) *
            ch *
            layer.amp *
            0.6
        ctx.lineTo(x, y)
      }
      ctx.lineTo(cw, ch)
      ctx.closePath()
      const [r, g, b] = layer.rgb
      const grad = ctx.createLinearGradient(0, baseY - ch * layer.amp * 1.6, 0, ch)
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`)
      grad.addColorStop(0.25, `rgba(${r},${g},${b},${layer.a})`)
      grad.addColorStop(1, `rgba(${r},${g},${b},${0.55 * layer.a})`)
      ctx.fillStyle = grad
      ctx.fill()
    })
    if (supportsFilter) ctx.filter = 'none'
    else {
      const img = ctx.getImageData(0, 0, cw, ch)
      const data = img.data
      const len = data.length
      if (!blurSrc || blurSrc.length !== len) {
        blurSrc = new Float32Array(len)
        blurTmp = new Float32Array(len)
      }
      for (let i = 0; i < len; i += 4) {
        const a = data[i + 3] / 255
        blurSrc[i] = data[i] * a
        blurSrc[i + 1] = data[i + 1] * a
        blurSrc[i + 2] = data[i + 2] * a
        blurSrc[i + 3] = data[i + 3]
      }
      boxBlur(blurSrc, blurTmp, cw, ch)
      for (let i = 0; i < len; i += 4) {
        const a = blurSrc[i + 3]
        const n = a > 0.01 ? 255 / a : 0
        data[i] = blurSrc[i] * n
        data[i + 1] = blurSrc[i + 1] * n
        data[i + 2] = blurSrc[i + 2] * n
        data[i + 3] = a
      }
      ctx.putImageData(img, 0, 0)
    }
    if (!started) {
      started = true
      root.classList.add('waves-on')
    }
  }

  const frame = (now) => {
    if (!active) return
    if (coarse && now - lastFrame < 32) {
      raf = requestAnimationFrame(frame)
      return
    }
    lastFrame = now
    const f = (now - t0) / 1000
    resize()
    ctx.clearRect(0, 0, cw, ch)
    ctx.globalCompositeOperation = 'lighter'
    if (supportsFilter) ctx.filter = 'blur(3.67px)'

    LAYERS.forEach((layer) => {
      const drift = Math.sin(0.35 * f + layer.ph) * ch * 0.03
      const baseY = ch * layer.base + drift
      ctx.beginPath()
      ctx.moveTo(0, ch)
      for (let x = 0; x <= cw; x += 2) {
        const u = x / cw
        const y =
          baseY +
          Math.sin(u * Math.PI * 2 * layer.k + f * layer.sp * 2 + layer.ph) * ch * layer.amp +
          Math.sin(u * Math.PI * 2 * (0.53 * layer.k) - f * layer.sp * 1.3 + 2 * layer.ph) *
            ch *
            layer.amp *
            0.6
        ctx.lineTo(x, y)
      }
      ctx.lineTo(cw, ch)
      ctx.closePath()
      const [r, g, b] = layer.rgb
      const grad = ctx.createLinearGradient(0, baseY - ch * layer.amp * 1.6, 0, ch)
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`)
      grad.addColorStop(0.25, `rgba(${r},${g},${b},${layer.a})`)
      grad.addColorStop(1, `rgba(${r},${g},${b},${0.55 * layer.a})`)
      ctx.fillStyle = grad
      ctx.fill()
    })

    if (supportsFilter) {
      ctx.filter = 'none'
    } else {
      const img = ctx.getImageData(0, 0, cw, ch)
      const data = img.data
      const len = data.length
      if (!blurSrc || blurSrc.length !== len) {
        blurSrc = new Float32Array(len)
        blurTmp = new Float32Array(len)
      }
      for (let i = 0; i < len; i += 4) {
        const a = data[i + 3] / 255
        blurSrc[i] = data[i] * a
        blurSrc[i + 1] = data[i + 1] * a
        blurSrc[i + 2] = data[i + 2] * a
        blurSrc[i + 3] = data[i + 3]
      }
      boxBlur(blurSrc, blurTmp, cw, ch)
      for (let i = 0; i < len; i += 4) {
        const a = blurSrc[i + 3]
        const n = a > 0.01 ? 255 / a : 0
        data[i] = blurSrc[i] * n
        data[i + 1] = blurSrc[i + 1] * n
        data[i + 2] = blurSrc[i + 2] * n
        data[i + 3] = a
      }
      ctx.putImageData(img, 0, 0)
    }

    if (!started) {
      started = true
      root.classList.add('waves-on')
    }
    raf = requestAnimationFrame(frame)
  }

  const onResize = () => resize()
  window.addEventListener('resize', onResize)
  resize()

  if (reduced) {
    drawStatic()
  } else {
    raf = requestAnimationFrame(frame)
  }

  return {
    setActive(on) {
      active = on
      if (!on) {
        cancelAnimationFrame(raf)
        return
      }
      if (reduced) {
        drawStatic()
        return
      }
      t0 = performance.now() - (lastFrame - t0)
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(frame)
    },
    destroy() {
      active = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      root.classList.remove('waves-on')
    },
  }
}