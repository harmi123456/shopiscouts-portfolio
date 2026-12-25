import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

const SCROLLER = '#smooth-wrapper'
const READY_EVENT = 'scrollsmoother:ready'
const STEP_PIN_MIN = 200
const SLIDE_MS = 550

function getScroller() {
  return ScrollSmoother.get() ? SCROLLER : undefined
}

function activateIncoming(panel) {
  panel.classList.remove('is-leaving')
  if (panel.classList.contains('is-on')) return

  panel.classList.add('is-prep')
  void panel.offsetHeight
  panel.classList.remove('is-prep')
  panel.classList.add('is-on')
}

function setActive(root, index) {
  const steps = [...root.querySelectorAll('[data-proof-step]')]
  const panels = [...root.querySelectorAll('[data-proof-panel]')]
  const next = Math.max(0, Math.min(steps.length - 1, index))
  const hasActive = root.dataset.proofActive !== undefined
  const prev = hasActive ? Number(root.dataset.proofActive) : -1

  if (hasActive && prev === next) return

  if (prev >= 0 && prev !== next) {
    panels.forEach((el) => el.classList.remove('sms-panel--initial'))
  }

  steps.forEach((el, i) => {
    el.classList.toggle('is-on', i === next)
    const btn = el.querySelector('button')
    if (btn) btn.setAttribute('aria-expanded', i === next ? 'true' : 'false')
  })

  const incoming = panels[next]

  panels.forEach((el, i) => {
    if (el === incoming) return
    if (el.classList.contains('is-on')) {
      el.classList.remove('is-on')
      el.classList.add('is-leaving')
    } else if (!el.classList.contains('is-leaving')) {
      el.classList.remove('is-on')
    }
    el.setAttribute('aria-hidden', 'true')
  })

  if (incoming) {
    incoming.setAttribute('aria-hidden', 'false')
    activateIncoming(incoming)
  }

  window.clearTimeout(root._proofSlideTimer)
  root._proofSlideTimer = window.setTimeout(() => {
    panels.forEach((el) => {
      if (!el.classList.contains('is-on')) el.classList.remove('is-leaving')
    })
  }, SLIDE_MS)

  root.dataset.proofActive = String(next)
}

function bindStepScroll(root, reduced, mobile) {
  const steps = [...root.querySelectorAll('[data-proof-step]')]
  const layout = root.querySelector('[data-proof-layout]')

  if (!steps.length || !layout) return () => {}

  if (reduced) {
    setActive(root, 0)
    return () => {}
  }

  const scroller = getScroller()

  if (mobile) {
    const triggers = steps.map((step, index) =>
      ScrollTrigger.create({
        trigger: step,
        scroller,
        start: 'top 58%',
        end: 'top 42%',
        invalidateOnRefresh: true,
        onEnter: () => setActive(root, index),
        onEnterBack: () => setActive(root, index),
      }),
    )
    setActive(root, 0)
    return () => {
      triggers.forEach((t) => t.kill())
    }
  }

  let activeIdx = -1

  const progressTrigger = ScrollTrigger.create({
    trigger: layout,
    scroller,
    start: 'top 55%',
    end: 'bottom 45%',
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const slot = self.progress * steps.length
      const idx = Math.min(
        steps.length - 1,
        Math.max(0, Math.floor(slot + 0.0001)),
      )
      if (idx === activeIdx) return
      activeIdx = idx
      setActive(root, idx)
    },
  })
  setActive(root, 0)

  return () => {
    progressTrigger.kill()
  }
}

function bindStickyPin(root, reduced, disablePin) {
  const layout = root.querySelector('[data-proof-layout]')
  const media = root.querySelector('.proof-strip__media')
  const stepsCol = root.querySelector('.proof-strip__steps')

  if (!layout || !media || !stepsCol || reduced || disablePin) return () => {}

  const scroller = getScroller()

  const pin = ScrollTrigger.create({
    trigger: layout,
    scroller,
    start: 'top top+=88',
    end: () =>
      `+=${Math.max(stepsCol.offsetHeight - window.innerHeight * 0.35, STEP_PIN_MIN)}`,
    pin: media,
    pinSpacing: false,
    anticipatePin: 1,
    invalidateOnRefresh: true,
  })

  return () => {
    pin.kill()
  }
}

function bindProofHeadReveal(root, reduced, mobile) {
  if (reduced || !mobile) return () => {}
  const head = root.querySelector('[data-proof-reveal]')
  if (!head) return () => {}

  const st = ScrollTrigger.create({
    trigger: head,
    scroller: getScroller(),
    start: 'top 92%',
    once: true,
    onEnter: () => head.classList.add('is-in'),
  })

  return () => st.kill()
}

function bindStepClicks(root) {
  const steps = [...root.querySelectorAll('[data-proof-step]')]
  const handlers = steps.map((stepEl, index) => {
    const btn = stepEl.querySelector('button')
    if (!btn) return null
    const onClick = () => {
      setActive(root, index)
      stepEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    btn.addEventListener('click', onClick)
    return () => btn.removeEventListener('click', onClick)
  })
  return () => handlers.forEach((fn) => fn?.())
}

export function initProofStrip(root) {
  if (root.dataset.proofMotionInit === '1') return () => {}
  root.dataset.proofMotionInit = '1'

  const reduced =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    location.search.includes('static')

  const mobileMq = window.matchMedia('(width <= 900px)')

  let scrollCleanup = () => {}
  let pinCleanup = () => {}
  let headRevealCleanup = () => {}

  const cleanups = [bindStepClicks(root)]

  const bootScroll = () => {
    scrollCleanup()
    pinCleanup()
    headRevealCleanup()
    const mobile = mobileMq.matches
    scrollCleanup = bindStepScroll(root, reduced, mobile)
    pinCleanup = bindStickyPin(root, reduced, mobile)
    headRevealCleanup = bindProofHeadReveal(root, reduced, mobile)
    ScrollTrigger.refresh()
  }

  const onMq = () => bootScroll()
  mobileMq.addEventListener('change', onMq)

  if (document.documentElement.classList.contains('gsap-smooth-active')) {
    bootScroll()
  } else {
    window.addEventListener(READY_EVENT, bootScroll, { once: true })
  }

  const onResize = () => ScrollTrigger.refresh()
  window.addEventListener('resize', onResize)

  return () => {
    window.removeEventListener(READY_EVENT, bootScroll)
    window.removeEventListener('resize', onResize)
    mobileMq.removeEventListener('change', onMq)
    window.clearTimeout(root._proofSlideTimer)
    scrollCleanup()
    pinCleanup()
    headRevealCleanup()
    delete root.dataset.proofMotionInit
    cleanups.forEach((fn) => fn?.())
  }
}