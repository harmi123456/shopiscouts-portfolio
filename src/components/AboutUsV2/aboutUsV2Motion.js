import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import {
  FitLine,
  SLACK,
  WMIN,
  fontReady,
  getActiveFontCapPx,
} from './aboutUsV2CapsFit.js'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

const SCROLLER = '#smooth-wrapper'
const CAPS_ST_ID = 'au2-caps-scroll'
const BASE = 1
const PEAK = 3.6
const HEADING_ROW_PAD = 8

function getScroller() {
  return ScrollSmoother.get() ? SCROLLER : undefined
}

function getStepPx() {
  const vh = window.innerHeight
  if (vh <= 640) return Math.round(vh * 0.62)
  return Math.round(vh * 0.7)
}

/**
 * @param {HTMLElement} root
 */
export function initAboutUsV2(root) {
  const track = root.querySelector('.about-us-v2__caps')
  const stage = root.querySelector('.about-us-v2__caps-stage')
  const list = root.querySelector('.about-us-v2__caps-list')
  const countEl = root.querySelector('[data-caps-index]')
  const capEls = [...root.querySelectorAll('[data-cap]')]
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!track || !stage || !list || !capEls.length) return undefined

  const items = capEls.map((c) => {
    const btn = c.querySelector('.about-us-v2__cap-line')
    const fitHost = c.querySelector('.about-us-v2__cap-fit')
    return {
      c,
      h: c.querySelector('.about-us-v2__cap-h'),
      btn,
      fitHost,
      fit: null,
      detail: c.querySelector('.about-us-v2__cap-detail'),
      text: btn?.dataset.fit || '',
    }
  })

  let W = 0
  let H = 0
  let step = 0
  let maxH = []
  let curIndex = -1
  let capsScrollTrigger = null
  let disposed = false
  const cleanups = []

  const setActiveIndex = (index) => {
    if (index === curIndex) return
    curIndex = index
    items.forEach((it, i) => {
      const on = i === index
      it.c.classList.toggle('is-on', on)
      if (it.detail) {
        it.detail.inert = !on
        it.detail.setAttribute('aria-hidden', on ? 'false' : 'true')
      }
    })
    if (countEl) countEl.textContent = String(index + 1)
  }

  const render = (x) => {
    if (!items.length || !W || !H || reduced) return

    let sum = 0
    const parts = items.map((_, i) => {
      const d = Math.abs(x - i)
      const blend = d < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * d) : 0
      const share = BASE + (PEAK - BASE) * blend
      sum += share
      return { share, blend }
    })

    const hs = parts.map((p) => (H * p.share) / sum)

    for (let pass = 0; pass < 3; pass += 1) {
      let over = 0
      let free = 0
      hs.forEach((h, i) => {
        if (h > maxH[i]) {
          over += h - maxH[i]
          hs[i] = maxH[i]
        } else if (h < maxH[i] - 0.5) {
          free += parts[i].share
        }
      })
      if (over < 0.5 || !free) break
      hs.forEach((h, i) => {
        if (h < maxH[i] - 0.5) {
          hs[i] += (over * parts[i].share) / free
        }
      })
    }

    items.forEach((it, i) => {
      const rowH = hs[i]
      const blend = parts[i].blend
      const opsz = 144 - 130 * blend
      let capH = rowH

      if (it.btn) {
        it.btn.style.setProperty('--cap-s', blend.toFixed(3))
        it.btn.style.setProperty('--cap-opsz', opsz.toFixed(2))
      }
      if (it.fit) {
        it.fit.setBlend(blend)
        const sizePx = it.fit.sizePxForRow(rowH, W, blend)
        it.fit.setSizePx(sizePx, W)
        it.fit.solve(W)
        capH = Math.max(rowH, it.fit.renderedHeight() + HEADING_ROW_PAD)
      }
      if (it.h) it.h.style.setProperty('--cap-h', `${capH.toFixed(1)}px`)
    })

    setActiveIndex(Math.round(x))
  }

  const killPin = () => {
    if (capsScrollTrigger) {
      capsScrollTrigger.kill()
      capsScrollTrigger = null
    }
    gsap.set(stage, { clearProps: 'transform,top,left,width' })
  }

  const measureLayout = () => {
    W = list.clientWidth
    if (W <= 0) return false

    items.forEach((it) => {
      if (it.fit) it.fit.lastW = -1
    })

    const activeCapPx = getActiveFontCapPx(window.innerWidth)
    maxH = items.map((it) => {
      if (!it.fit) return 60
      const fromFit = ((W * SLACK) / it.fit.em(WMIN)) * 0.76
      const fromCap = activeCapPx * 0.76
      return Math.min(fromFit, fromCap)
    })

    const detailH = Math.max(...items.map((it) => it.detail?.offsetHeight || 0))
    list.style.setProperty('--au2-caps-detail-h', `${detailH}px`)
    list.style.setProperty('--au2-caps-row-gap', '0px')
    list.style.rowGap = '0px'

    const sumMax = maxH.reduce((a, b) => a + b, 0)
    let minHeadStack = 0
    items.forEach((it) => {
      if (!it.fit) return
      it.fit.setBlend(0)
      const sizePx = it.fit.sizePxForRow(48, W, 0)
      it.fit.setSizePx(sizePx, W)
      it.fit.solve(W)
      minHeadStack += it.fit.renderedHeight() + HEADING_ROW_PAD
    })

    H = Math.max(
      minHeadStack,
      Math.min(list.clientHeight - detailH, sumMax * 0.58),
    )
    return true
  }

  const rebuildPin = () => {
    if (disposed || reduced) return

    killPin()
    if (!measureLayout()) return

    root.classList.add('is-caps-pinned')

    step = getStepPx()
    const steps = Math.max(1, items.length - 1)
    const pinDistance = step * steps
    const trackHeight = Math.round(window.innerHeight) + pinDistance

    track.style.height = `${trackHeight}px`
    track.style.minHeight = `${trackHeight}px`
    track.style.setProperty('--au2-caps-step', `${step}px`)
    track.style.setProperty('--au2-caps-steps', String(steps))

    const scroller = getScroller()
    capsScrollTrigger = ScrollTrigger.create({
      id: CAPS_ST_ID,
      trigger: track,
      scroller,
      start: 'top top',
      end: 'bottom bottom',
      pin: stage,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      scrub: 0.35,
      onUpdate: (self) => {
        render(self.progress * (items.length - 1))
      },
    })
  }

  const setupStatic = () => {
    killPin()
    root.classList.remove('is-caps-pinned')
    root.removeAttribute('data-caps-ready')
    track.style.removeProperty('height')
    track.style.removeProperty('min-height')
    items.forEach((it) => {
      if (it.fitHost && it.text) {
        it.fitHost.textContent = it.text
        it.fitHost.classList.remove('fit')
      }
      it.c.classList.add('is-on')
      if (it.detail) {
        it.detail.inert = false
        it.detail.removeAttribute('aria-hidden')
      }
    })
  }

  const boot = () => {
    if (disposed) return

    if (reduced) {
      setupStatic()
      return
    }

    items.forEach((it, i) => {
      if (!it.fitHost || !it.text) return
      it.fitHost.textContent = ''
      it.fitHost.classList.remove('fit')
      it.fit = new FitLine(it.fitHost, it.text, { wght: 800 })
      if (it.h) it.h.style.gridRow = String(i + 1)
    })
    root.setAttribute('data-caps-ready', '')

    rebuildPin()
    curIndex = -1
    render(0)
    ScrollTrigger.refresh()
  }

  fontReady.then(boot)

  items.forEach((it, i) => {
    const go = () => {
      const st = ScrollTrigger.getById(CAPS_ST_ID)
      if (!st || reduced) return
      const target = st.start + i * step + 1
      const smoother = ScrollSmoother.get()
      if (smoother) smoother.scrollTo(target, true)
      else window.scrollTo({ top: target, behavior: 'smooth' })
    }
    it.btn?.addEventListener('click', go)
    it.btn?.addEventListener('focus', go)
    cleanups.push(() => {
      it.btn?.removeEventListener('click', go)
      it.btn?.removeEventListener('focus', go)
    })
  })

  const onResize = () => {
    if (reduced) return
    rebuildPin()
    const st = ScrollTrigger.getById(CAPS_ST_ID)
    if (st) render(st.progress * (items.length - 1))
    ScrollTrigger.refresh()
  }

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => onResize()) : null
  ro?.observe(list)
  ro?.observe(track)

  const onSmootherReady = () => {
    if (!disposed && !reduced) onResize()
  }
  window.addEventListener('scrollsmoother:ready', onSmootherReady)

  const ctx = gsap.context(() => {}, root)
  cleanups.push(() => ctx.revert())

  return () => {
    disposed = true
    window.removeEventListener('scrollsmoother:ready', onSmootherReady)
    ro?.disconnect()
    cleanups.forEach((fn) => fn())
    killPin()
    setupStatic()
    items.forEach((it) => {
      it.c.classList.remove('is-on')
      if (it.btn) {
        it.btn.style.removeProperty('--cap-s')
        it.btn.style.removeProperty('--cap-opsz')
      }
      if (it.h) {
        it.h.style.removeProperty('--cap-h')
        it.h.style.removeProperty('grid-row')
      }
    })
  }
}