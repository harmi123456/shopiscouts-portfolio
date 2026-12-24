import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { initHowHolo } from './howHolo.js'
import { initHowPeelStickers } from './howPeelStickers.js'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

const SCROLLER = '#smooth-wrapper'
const READY_EVENT = 'scrollsmoother:ready'

function getScroller() {
  if (ScrollSmoother.get()) return SCROLLER
  return undefined
}

export function initHow(root) {
  if (root.dataset.servicesMotionInit === '1') return () => {}
  root.dataset.servicesMotionInit = '1'

  const section = root
  const cardsList = root.querySelector('[data-services-cards]')
  const cardEls = [...root.querySelectorAll('[data-services-card]')]
  const pathEl = root.querySelector('[data-services-path]')
  const reduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    location.search.includes('static')

  const cleanups = [initHowHolo(root), initHowPeelStickers(root)]

  if (!cardsList || !pathEl || !cardEls.length) {
    return () => {
      delete root.dataset.servicesMotionInit
      cleanups.forEach((fn) => fn?.())
    }
  }

  let pathLen = 0
  let pathTrigger = null

  const applyPathOffset = (t) => {
    if (!pathLen) return
    const p = typeof t === 'number' ? t : pathTrigger?.progress ?? 0
    pathEl.style.strokeDashoffset = `${pathLen * (1 - p)}`
  }

  const pathHost = root.querySelector('[data-services-path-host]') || section
  const stage = root.querySelector('[data-services-stage]') || cardsList

  const layoutPath = () => {
    const hostRect = pathHost.getBoundingClientRect()
    const points = cardEls.map((card) => {
      const r = card.getBoundingClientRect()
      return {
        x: r.left - hostRect.left + r.width / 2,
        y: r.top - hostRect.top + r.height / 2,
      }
    })
    if (!points.length) return

    const first = points[0]
    const last = points[points.length - 1]
    const left = 8
    const right = hostRect.width - 8
    const startY = first.y - 100
    const dx = first.x - left
    let d = `M ${left} ${startY} C ${left + dx * 0.5} ${startY}, ${first.x - dx * 0.5} ${first.y}, ${first.x} ${first.y}`

    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1]
      const cur = points[i]
      const gap = cur.x - prev.x
      d += ` C ${prev.x + gap * 0.5} ${prev.y}, ${cur.x - gap * 0.5} ${cur.y}, ${cur.x} ${cur.y}`
    }

    const endY = last.y + 100
    const tail = right - last.x
    d += ` C ${last.x + tail * 0.5} ${last.y}, ${right - tail * 0.5} ${endY}, ${right} ${endY}`

    pathEl.setAttribute('d', d)
    pathLen = pathEl.getTotalLength() || 0
    pathEl.style.strokeDasharray = `${pathLen}`
    applyPathOffset()
    pathTrigger?.refresh()
  }

  const bindPathScroll = () => {
    pathTrigger?.kill()
    pathTrigger = null

    if (reduced || window.matchMedia('(width <= 1199.98px)').matches) {
      pathEl.style.strokeDashoffset = '0'
      return
    }

    pathTrigger = ScrollTrigger.create({
      trigger: cardsList,
      scroller: getScroller(),
      start: 'top 74%',
      end: 'bottom 18%',
      scrub: 0.32,
      invalidateOnRefresh: true,
      onUpdate: (self) => applyPathOffset(self.progress),
    })
    applyPathOffset(pathTrigger.progress)
  }

  const ro = new ResizeObserver(() => {
    requestAnimationFrame(() => {
      layoutPath()
      bindPathScroll()
    })
  })
  ro.observe(section)
  ro.observe(pathHost)
  ro.observe(stage)
  ro.observe(cardsList)

  const onReady = () => {
    layoutPath()
    bindPathScroll()
    ScrollTrigger.refresh()
  }

  window.addEventListener('resize', onReady)
  window.addEventListener(READY_EVENT, onReady)
  document.fonts.ready.then(onReady)
  onReady()

  if (reduced) {
    return () => {
      window.removeEventListener('resize', onReady)
      window.removeEventListener(READY_EVENT, onReady)
      ro.disconnect()
      pathTrigger?.kill()
      delete root.dataset.servicesMotionInit
      cleanups.forEach((fn) => fn?.())
    }
  }

  cardsList.classList.add('armed')

  let revealed = false
  const revealObserver = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || revealed) return
      revealed = true
      revealObserver.disconnect()
      cardsList.classList.add('in')
      window.setTimeout(() => cardsList.classList.add('done'), 1200)
    },
    { threshold: 0.3 },
  )

  revealObserver.observe(cardsList)

  return () => {
    window.removeEventListener('resize', onReady)
    window.removeEventListener(READY_EVENT, onReady)
    ro.disconnect()
    revealObserver.disconnect()
    pathTrigger?.kill()
    delete root.dataset.servicesMotionInit
    cardsList.classList.remove('armed', 'in', 'done')
    cleanups.forEach((fn) => fn?.())
  }
}