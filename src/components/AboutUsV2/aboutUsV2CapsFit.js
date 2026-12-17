/** Port of Spicy Design fit-engine (scoped to About Us V2 capabilities). */

export const WMIN = 25
export const WMAX = 151
export const STEP = 9
export const SLACK = 0.994
export const OPSZ_INACTIVE = 144
export const OPSZ_ACTIVE = 14
export const MAX_ACTIVE_FONT_PX = 285

/** Responsive cap: never above 285px on desktop. */
export function getActiveFontCapPx(viewportW = 1200) {
  const vw = viewportW || 1200
  if (vw <= 749) return Math.min(MAX_ACTIVE_FONT_PX, Math.round(vw * 0.44))
  if (vw <= 1100) return Math.min(MAX_ACTIVE_FONT_PX, Math.round(vw * 0.28))
  return MAX_ACTIVE_FONT_PX
}

const SAMPLES = []
for (let w = WMIN; w <= WMAX; w += STEP) SAMPLES.push(w)

const tables = new Map()

const FONT_STACK = '"Roboto Flex", system-ui, -apple-system, "Segoe UI", sans-serif'

export function clamp(v, a, b) {
  return v < a ? a : v > b ? b : v
}

export function ensureTables(pairs) {
  const need = []
  const seen = new Set()
  for (const [c, w] of pairs) {
    const k2 = `${c}|${w}`
    if (!tables.has(k2) && !seen.has(k2)) {
      seen.add(k2)
      need.push([c, w])
    }
  }
  if (!need.length) return

  const box = document.createElement('div')
  box.style.cssText = `position:absolute;left:-99999px;top:0;visibility:hidden;white-space:pre;font-family:${FONT_STACK};font-size:400px;line-height:1;width:max-content`
  const spans = []
  for (const [c, w] of need) {
    for (const s of SAMPLES) {
      const el = document.createElement('span')
      el.textContent = c
      el.style.cssText = `display:inline-block;white-space:pre;font-weight:${w};font-variation-settings:"wdth" ${s},"opsz" 144`
      box.appendChild(el)
      spans.push(el)
    }
  }
  document.body.appendChild(box)
  let k = 0
  for (const [c, w] of need) {
    const arr = new Float32Array(SAMPLES.length)
    for (let i = 0; i < SAMPLES.length; i += 1) {
      arr[i] = spans[k].getBoundingClientRect().width / 400
      k += 1
    }
    tables.set(`${c}|${w}`, arr)
  }
  box.remove()
}

function adv(tbl, wdth) {
  const t = (wdth - WMIN) / STEP
  const i = Math.min(SAMPLES.length - 2, Math.max(0, Math.floor(t)))
  return tbl[i] + (tbl[i + 1] - tbl[i]) * (t - i)
}

export class FitLine {
  constructor(el, text, { wght = 820, weights = null } = {}) {
    this.el = el
    el.classList.add('fit')
    el.textContent = ''
    this.chars = [...text]
    this.wghts = weights || this.chars.map(() => wght)
    ensureTables(this.chars.map((c, i) => [c, this.wghts[i]]))
    this.tbl = this.chars.map((c, i) => tables.get(`${c}|${this.wghts[i]}`))
    this.spans = this.chars.map((c, i) => {
      const s = document.createElement('span')
      s.className = 'ch'
      s.textContent = c
      if (weights) s.style.fontWeight = String(this.wghts[i])
      el.appendChild(s)
      return s
    })
    this.infl = new Float32Array(this.chars.length)
    this.cur = new Float32Array(this.chars.length).fill(-1)
    this.size = 100
    this.lastW = -1
    this.opsz = OPSZ_INACTIVE
    this.blend = 0
  }

  /** @param {number} blend 0 inactive … 1 active */
  setBlend(blend) {
    this.blend = clamp(blend, 0, 1)
    this.opsz = OPSZ_INACTIVE + (OPSZ_ACTIVE - OPSZ_INACTIVE) * this.blend
  }

  em(wdth) {
    let s = 0
    for (const t of this.tbl) s += adv(t, wdth)
    return s
  }

  setSizePx(size, W) {
    const ceiling = (W * SLACK) / this.em(WMIN)
    const vw = typeof window !== 'undefined' ? window.innerWidth : W
    this.size = Math.min(size, ceiling, getActiveFontCapPx(vw))
    this.el.style.fontSize = `${this.size.toFixed(2)}px`
    this.el.style.setProperty('--cap-fit-size', this.size.toFixed(2))
    return this.size
  }

  /** Painted height of the fit line at current font-size / variations. */
  renderedHeight() {
    return Math.ceil(this.el.getBoundingClientRect().height)
  }

  /** Desktop baseline ~104px; active capped at getActiveFontCapPx (max 285). */
  sizePxForRow(rowH, W, blend) {
    const rowSize = rowH / 0.76
    const vw = typeof window !== 'undefined' ? window.innerWidth : W
    const activeCap = getActiveFontCapPx(vw)
    const t = clamp(blend, 0, 1)
    const cappedRow = Math.min(rowSize, activeCap)
    if (vw < 750) {
      const mobileBase = Math.min(64, rowSize)
      return mobileBase + (Math.min(cappedRow, activeCap) - mobileBase) * t
    }
    return 104 + (cappedRow - 104) * t
  }

  /** Shrink wdth if opsz 14 paints wider than the tables used by solve(). */
  clampToWidth(target, depth = 0) {
    if (depth > 4) return
    const maxW = target * SLACK
    let box = this.el.getBoundingClientRect().width
    if (!box || box <= maxW + 1) return

    const ratio = maxW / box
    for (let i = 0; i < this.spans.length; i += 1) {
      let w = this.cur[i]
      if (w <= 0) continue
      w = clamp(w * ratio, WMIN, WMAX)
      this.cur[i] = Math.round(w * 10) / 10
      this.spans[i].style.setProperty('--w', this.cur[i].toFixed(1))
    }

    box = this.el.getBoundingClientRect().width
    if (box > maxW + 1 && ratio < 0.98) {
      this.clampToWidth(target, depth + 1)
    }
  }

  solve(target, amp = 0) {
    const goal = (target * SLACK) / this.size
    const n = this.tbl.length
    const e = this.infl
    let lo = WMIN - amp
    let hi = WMAX
    for (let k = 0; k < 15; k += 1) {
      const c2 = (lo + hi) / 2
      let s = 0
      for (let i = 0; i < n; i += 1) {
        let w = c2 + amp * e[i]
        w = w < WMIN ? WMIN : w > WMAX ? WMAX : w
        s += adv(this.tbl[i], w)
      }
      if (s > goal) hi = c2
      else lo = c2
    }
    const c = (lo + hi) / 2
    for (let i = 0; i < n; i += 1) {
      let w = c + amp * e[i]
      w = w < WMIN ? WMIN : w > WMAX ? WMAX : w
      if (Math.abs(w - this.cur[i]) > 0.12) {
        this.cur[i] = Math.round(w * 10) / 10
        this.spans[i].style.setProperty('--w', this.cur[i].toFixed(1))
      }
    }
    if (Math.abs(target - this.lastW) > 0.2) {
      this.lastW = target
      this.el.style.width = `${target.toFixed(1)}px`
    }

    if (this.opsz < 40) {
      this.clampToWidth(target)
    }
  }
}

const ROBOTO_FLEX_CSS =
  'https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000&display=swap'

function ensureRobotoFlexStylesheet() {
  const id = 'about-us-v2-roboto-flex'
  if (document.getElementById(id) || document.querySelector('link[href*="Roboto+Flex"]')) {
    return Promise.resolve()
  }
  return new Promise((resolve, reject) => {
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = ROBOTO_FLEX_CSS
    link.onload = () => resolve()
    link.onerror = () => reject(new Error('Roboto Flex stylesheet failed'))
    document.head.appendChild(link)
  })
}

function loadRobotoFlexAxis(wght, opsz) {
  if (!document.fonts?.load) return Promise.resolve()
  const probe = document.createElement('span')
  probe.textContent = 'Sgy'
  probe.setAttribute('aria-hidden', 'true')
  probe.style.cssText = [
    'position:absolute',
    'left:-9999px',
    'top:0',
    'visibility:hidden',
    'font-family:"Roboto Flex",sans-serif',
    `font-weight:${wght}`,
    `font-variation-settings:"wdth" 100,"opsz" ${opsz}`,
    'font-size:48px',
  ].join(';')
  document.body.appendChild(probe)
  return document.fonts
    .load(`${wght} 48px "Roboto Flex"`)
    .catch(() => {})
    .finally(() => probe.remove())
}

export const fontReady =
  typeof document !== 'undefined'
    ? Promise.race([
        ensureRobotoFlexStylesheet()
          .then(() =>
            Promise.all([
              ...['800', '820', '620'].flatMap((w) =>
                [14, 144].map((opsz) => loadRobotoFlexAxis(w, opsz)),
              ),
              document.fonts?.ready,
            ]),
          )
          .then(() => undefined),
        new Promise((r) => setTimeout(r, 3500)),
      ]).catch(() => {})
    : Promise.resolve()