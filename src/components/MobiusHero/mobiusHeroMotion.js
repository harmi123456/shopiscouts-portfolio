import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'

gsap.registerPlugin(ScrollTrigger, CustomEase)
CustomEase.create('mobiusEase', '0.22, 1, 0.36, 1')

const PHONE_MAX = 749

function isPhone() {
  return innerWidth <= PHONE_MAX
}

function formatClock() {
  const date = new Date()
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date)
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00'
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00'
  const day = parts.find((p) => p.type === 'dayPeriod')?.value ?? ''
  return `${hour}:${minute} ${day}`.toUpperCase()
}

/**
 * @param {HTMLElement} root
 */
export function initMobiusHero(root) {
  const section = root.querySelector('.mobius-hero')
  const stack = root.querySelector('.mobius-hero__stack')
  const bg = root.querySelector('.mobius-hero__bg')
  const cards = stack ? [...stack.querySelectorAll('.mobius-hero__card')] : []
  const introInner = root.querySelector('.mobius-hero__intro-inner')
  const introWrap = root.querySelector('.mobius-hero__intro-wrap')
  const wordBlock = root.querySelector('.mobius-hero__word')
  const wordInner = root.querySelector('.mobius-hero__word-inner')
  const metaInner = root.querySelector('.mobius-hero__meta-inner')
  const copyInner = root.querySelector('.mobius-hero__copy-inner')
  const clockEl = root.querySelector('[data-mobius-clock]')

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let loaderDone = !document.documentElement.classList.contains('f-loading')
  let introPlayed = false
  let introTl = null
  let gsapCtx = null
  let introObserver = null
  let clockTimer = 0
  let scrollTimelineMounted = false
  let scrollTl = null
  let stickyScrollTrigger = null

  const resetScrollTransforms = () => {
    if (stack) gsap.set(stack, { y: 0, clearProps: 'transform' })
    cards.forEach((card) => {
      gsap.set(card, { y: 0, x: 0, rotation: 0, scale: 1, autoAlpha: 1, clearProps: 'transform' })
    })
    if (wordBlock) gsap.set(wordBlock, { y: 0, clearProps: 'transform' })
    if (introWrap) gsap.set(introWrap, { y: 0, autoAlpha: 1, clearProps: 'transform' })
    if (bg) gsap.set(bg, { y: 0, scale: 1, clearProps: 'transform' })
    introWrap?.classList.remove('is-mobius-intro-sticky')
  }

  const teardownScrollTimeline = () => {
    stickyScrollTrigger?.kill()
    stickyScrollTrigger = null
    scrollTl?.scrollTrigger?.kill()
    scrollTl?.kill()
    scrollTl = null
    scrollTimelineMounted = false
    resetScrollTransforms()
  }

  const mountScrollTimeline = () => {
    if (scrollTimelineMounted || reduced || !section || !cards.length) return
    scrollTimelineMounted = true

    resetScrollTransforms()

    const scrollDistance = isPhone() ? '+=100%' : '+=120%'
    const lift = isPhone() ? -innerHeight * 1.05 : -innerHeight * 1.15

    if (isPhone()) {
      stickyScrollTrigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: scrollDistance,
        invalidateOnRefresh: true,
        onToggle: (self) => {
          introWrap?.classList.toggle('is-mobius-intro-sticky', self.isActive)
        },
      })
      return
    }

    scrollTl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: scrollDistance,
        scrub: 0.9,
        invalidateOnRefresh: true,
      },
    })

    if (stack) {
      scrollTl.fromTo(stack, { y: 0 }, { y: lift * 0.52, ease: 'none' }, 0)
    }

    cards.forEach((card, index) => {
      const slot = card.closest('.mobius-hero__card-slot')
      const factor = Number(slot?.dataset.scrollFactor || 1)
      const drift = factor > 1 ? 14 : -12
      const sway = index % 2 ? 36 : -32

      scrollTl.fromTo(
        card,
        { y: 0, x: 0, rotation: 0, scale: 1 },
        {
          y: lift * factor,
          x: sway,
          rotation: drift,
          scale: 1.05,
          ease: 'none',
        },
        0,
      )
    })

    scrollTl.fromTo(
      cards,
      { autoAlpha: 1 },
      {
        autoAlpha: 0,
        ease: 'none',
        duration: 0.18,
      },
      0.82,
    )

    if (wordBlock) {
      scrollTl.fromTo(wordBlock, { y: 0 }, { y: -56, ease: 'none' }, 0)
    }

    if (introWrap) {
      scrollTl.fromTo(
        introWrap,
        { y: 0, autoAlpha: 1 },
        {
          y: -120,
          autoAlpha: 0,
          ease: 'none',
        },
        0.08,
      )
    }

    if (bg) {
      scrollTl.fromTo(
        bg,
        { y: 0, scale: 1 },
        {
          y: -innerHeight * 0.12,
          scale: 1.08,
          ease: 'none',
        },
        0,
      )
    }
  }

  const revealStatic = () => {
    root.classList.add('is-mobius-ready')
    if (introInner) gsap.set(introInner, { clearProps: 'all' })
    if (wordBlock) gsap.set(wordBlock, { y: 0, clearProps: 'transform' })
    if (wordInner) gsap.set(wordInner, { clearProps: 'all' })
    if (metaInner) gsap.set(metaInner, { clearProps: 'all' })
    if (copyInner) gsap.set(copyInner, { clearProps: 'all' })
    if (bg) gsap.set(bg, { y: 0, scale: 1, clearProps: 'transform' })
    if (introWrap) gsap.set(introWrap, { y: 0, autoAlpha: 1, clearProps: 'transform' })
    if (stack) gsap.set(stack, { y: 0 })
    cards.forEach((card) => {
      gsap.set(card, { y: 0, x: 0, rotation: 0, scale: 1, autoAlpha: 1 })
    })
    mountScrollTimeline()
    ScrollTrigger.refresh()
  }

  const runIntro = () => {
    if (!loaderDone || introPlayed || !section) return
    introPlayed = true

    if (reduced) {
      revealStatic()
      return
    }

    introTl?.kill()
    const stackRise = isPhone() ? innerHeight * 0.14 : innerHeight * 0.18
    const enterY = isPhone() ? innerHeight * 0.12 : innerHeight * 0.16
    const frontLast = cards.length - 1
    const frontCard = cards[frontLast]
    const backCards = cards.filter((_, index) => index !== frontLast)

    gsap.set(stack, { y: stackRise })
    gsap.set(backCards, { y: enterY, autoAlpha: 0 })
    gsap.set(frontCard, { y: enterY, autoAlpha: 1 })
    gsap.set([introInner, metaInner, copyInner].filter(Boolean), { yPercent: 115, autoAlpha: 0 })
    gsap.set(wordInner, { yPercent: 108, autoAlpha: 0 })
    if (bg) gsap.set(bg, { scale: 1.06, y: 24 })

    cards.forEach((card, index) => {
      gsap.set(card, { rotation: index === frontLast ? 10 : index % 2 ? -11 : 11 })
    })

    introTl = gsap.timeline({
      defaults: { ease: 'mobiusEase' },
      onComplete: () => {
        revealStatic()
      },
    })

    introTl.to(stack, { y: 0, duration: 1.35, ease: 'mobiusEase' }, 0)

    cards.forEach((card, index) => {
      const slot = card.closest('.mobius-hero__card-slot')
      const delay = Number(slot?.dataset.introDelay || 0)
      const isFront = index === frontLast
      introTl.to(
        card,
        {
          y: 0,
          rotation: 0,
          ...(isFront ? {} : { autoAlpha: 1 }),
          duration: isFront ? 1.45 : 1.2,
        },
        0.06 + delay,
      )
    })

    if (bg) {
      introTl.to(bg, { scale: 1, y: 0, duration: 1.5, ease: 'mobiusEase' }, 0)
    }

    introTl
      .to(introInner, { yPercent: 0, autoAlpha: 1, duration: 1.05 }, 0.1)
      .to(wordInner, { yPercent: 0, autoAlpha: 1, duration: 1.2 }, 0.18)
      .to(metaInner, { yPercent: 0, autoAlpha: 1, duration: 0.9 }, 0.42)
      .to(copyInner, { yPercent: 0, autoAlpha: 1, duration: 0.9 }, 0.48)
  }

  const bindLoader = () => {
    if (document.documentElement.classList.contains('f-loading')) {
      introObserver = new MutationObserver(() => {
        if (!document.documentElement.classList.contains('f-loading')) {
          loaderDone = true
          introObserver?.disconnect()
          runIntro()
        }
      })
      introObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    } else {
      runIntro()
    }
  }

  const tickClock = () => {
    if (clockEl) clockEl.textContent = formatClock()
  }
  tickClock()
  clockTimer = window.setInterval(tickClock, 30_000)

  gsapCtx = gsap.context(() => {
    if (!section || !cards.length) return

    bindLoader()

    if (reduced) {
      revealStatic()
      return
    }
  }, root)

  const onSmootherReady = () => ScrollTrigger.refresh()
  window.addEventListener('scrollsmoother:ready', onSmootherReady)

  const onResize = () => {
    if (!root.classList.contains('is-mobius-ready')) {
      ScrollTrigger.refresh()
      return
    }
    teardownScrollTimeline()
    mountScrollTimeline()
    ScrollTrigger.refresh()
  }
  window.addEventListener('resize', onResize, { passive: true })

  return () => {
    introObserver?.disconnect()
    window.clearInterval(clockTimer)
    window.removeEventListener('scrollsmoother:ready', onSmootherReady)
    window.removeEventListener('resize', onResize)
    introTl?.kill()
    teardownScrollTimeline()
    gsapCtx?.revert()
    introWrap?.classList.remove('is-mobius-intro-sticky')
    root.classList.remove('is-mobius-ready')
  }
}