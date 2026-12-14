import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { FEEDBACK_ITEMS } from './feedbackData.js'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

const CARD_SEGMENT = 0.22
const SCROLLER = '#smooth-wrapper'
const READY_EVENT = 'scrollsmoother:ready'

const CARD_BASE = {
  xPercent: -50,
  yPercent: -50,
  transformOrigin: '50% 50%',
}

const CARD_FROM = {
  ...CARD_BASE,
  scale: 0,
  rotation: 20,
  rotationX: 100,
  rotationY: 300,
}

function getScroller() {
  if (ScrollSmoother.get()) return SCROLLER
  return undefined
}

function bindFeedback(root) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const block = root.querySelector('.feedback-block')
  const sticky = root.querySelector('.feedback-sticky')
  const loop = root.querySelector('.feedback-loop')
  const wraps = loop ? [...loop.querySelectorAll('.marquee-wrap')] : []
  const cards = FEEDBACK_ITEMS.map((item) =>
    root.querySelector(`.feedback-card._${item.id}`),
  ).filter(Boolean)

  const cleanups = []
  const scroller = getScroller()

  cards.forEach((card, i) => {
    if (card) card.style.zIndex = String(i + 1)
  })

  if (reduced) {
    cards.forEach((card) => {
      gsap.set(card, { clearProps: 'all' })
    })
    requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => {
      cards.forEach((card) => {
        if (card) card.style.zIndex = ''
      })
    }
  }

  if (loop && wraps.length) {
    wraps.forEach((wrap) => {
      const tween = gsap.to(wrap, {
        xPercent: -100,
        duration: 60,
        ease: 'none',
        repeat: -1,
      })
      cleanups.push(() => tween.kill())
    })
  }

  if (block && sticky && cards.length) {
    cards.forEach((card) => {
      gsap.set(card, { ...CARD_FROM })
    })

    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: {
        trigger: block,
        scroller,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8,
        pin: sticky,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    })

    FEEDBACK_ITEMS.forEach((cfg, index) => {
      const card = cards[index]
      if (!card) return
      tl.to(
        card,
        {
          ...CARD_BASE,
          scale: 1,
          rotation: cfg.rotZ,
          rotationX: 0,
          rotationY: 0,
          duration: CARD_SEGMENT,
        },
        index * CARD_SEGMENT,
      )
    })

    cleanups.push(() => {
      tl.scrollTrigger?.kill()
      tl.kill()
      gsap.set(sticky, { clearProps: 'all' })
      cards.forEach((card) => gsap.set(card, { clearProps: 'all' }))
    })
  }

  const onResize = () => ScrollTrigger.refresh()
  window.addEventListener('orientationchange', onResize)
  cleanups.push(() => window.removeEventListener('orientationchange', onResize))

  requestAnimationFrame(() => ScrollTrigger.refresh())

  return () => {
    cleanups.forEach((fn) => fn())
    cards.forEach((card) => {
      if (card) card.style.zIndex = ''
    })
  }
}

export function initFeedback(root) {
  let teardown = () => {}
  let disposed = false

  const mount = () => {
    if (disposed) return
    teardown()
    teardown = bindFeedback(root) || (() => {})
  }

  if (ScrollSmoother.get()) {
    mount()
  } else {
    const onReady = () => mount()
    window.addEventListener(READY_EVENT, onReady)
    const poll = window.setInterval(() => {
      if (ScrollSmoother.get()) {
        window.clearInterval(poll)
        mount()
      }
    }, 32)
    const fallback = window.setTimeout(() => {
      window.clearInterval(poll)
      if (!disposed) mount()
    }, 1500)
    teardown = () => {
      window.removeEventListener(READY_EVENT, onReady)
      window.clearInterval(poll)
      window.clearTimeout(fallback)
    }
  }

  return () => {
    disposed = true
    teardown()
  }
}