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

  const revealStatic = () => {
    root.classList.add('is-mobius-ready')
    if (introInner) gsap.set(introInner, { clearProps: 'all' })
    if (wordBlock) gsap.set(wordBlock, { clearProps: 'transform' })
    if (wordInner) gsap.set(wordInner, { clearProps: 'all' })
    if (metaInner) gsap.set(metaInner, { clearProps: 'all' })
    if (copyInner) gsap.set(copyInner, { clearProps: 'all' })
    if (stack) gsap.set(stack, { clearProps: 'transform,opacity' })
    if (bg) gsap.set(bg, { clearProps: 'transform' })
    cards.forEach((card) => {
      gsap.set(card, { clearProps: 'transform,opacity,visibility' })
    })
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

    gsap.set(stack, { y: stackRise })
    gsap.set(cards, { y: enterY, autoAlpha: 0 })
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
        ScrollTrigger.refresh()
      },
    })

    introTl.to(stack, { y: 0, duration: 1.35, ease: 'mobiusEase' }, 0)

    cards.forEach((card, index) => {
      const slot = card.closest('.mobius-hero__card-slot')
      const delay = Number(slot?.dataset.introDelay || 0)
      introTl.to(
        card,
        {
          y: 0,
          rotation: 0,
          autoAlpha: 1,
          duration: index === frontLast ? 1.45 : 1.2,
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

    const scrollDistance = isPhone() ? '+=100%' : '+=120%'
    const lift = isPhone() ? -innerHeight * 1.05 : -innerHeight * 1.15

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: scrollDistance,
        scrub: 0.55,
        invalidateOnRefresh: true,
      },
    })

    if (stack) {
      tl.to(stack, { y: lift * 0.52, ease: 'power1.out' }, 0)
    }

    cards.forEach((card, index) => {
      const slot = card.closest('.mobius-hero__card-slot')
      const factor = Number(slot?.dataset.scrollFactor || 1)
      const drift = factor > 1 ? 14 : -12
      const sway = index % 2 ? 36 : -32
      tl.to(
        card,
        {
          y: lift * factor,
          x: sway,
          rotation: drift,
          scale: 1.05,
          ease: 'power1.out',
        },
        0,
      )
    })

    tl.to(
      cards,
      {
        autoAlpha: 0,
        ease: 'none',
        duration: 0.18,
      },
      0.82,
    )

    if (wordBlock) {
      tl.to(
        wordBlock,
        {
          y: isPhone() ? -32 : -56,
          ease: 'none',
        },
        0,
      )
    }

    if (introWrap) {
      tl.to(
        introWrap,
        {
          y: isPhone() ? -80 : -120,
          autoAlpha: 0,
          ease: 'none',
        },
        0.08,
      )
    }

    if (bg) {
      tl.to(
        bg,
        {
          y: -innerHeight * 0.12,
          scale: 1.08,
          ease: 'none',
        },
        0,
      )
    }
  }, root)

  const onSmootherReady = () => ScrollTrigger.refresh()
  window.addEventListener('scrollsmoother:ready', onSmootherReady)

  const onResize = () => ScrollTrigger.refresh()
  window.addEventListener('resize', onResize, { passive: true })

  return () => {
    introObserver?.disconnect()
    window.clearInterval(clockTimer)
    window.removeEventListener('scrollsmoother:ready', onSmootherReady)
    window.removeEventListener('resize', onResize)
    introTl?.kill()
    gsapCtx?.revert()
    root.classList.remove('is-mobius-ready')
  }
}