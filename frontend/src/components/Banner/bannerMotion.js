import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { CustomEase } from 'gsap/CustomEase'
import { mountBannerWave } from './bannerWave.js'
import { mountBannerWordmark } from './bannerWordmarkPaths.js'

gsap.registerPlugin(ScrollTrigger, CustomEase)
CustomEase.create('reveal', '0.11,0.06,0.18,1')

const PHONE_MAX = 749
const PARALLAX = 0.4
const PHONE_PARALLAX = 0.5
const FADE_START = 0.14
const FADE_END = 0.58
const WM = { y: 105, dur: 1.2, stagger: 0.06 }
const ATF = { at: 0.34, y: 105, dur: 1.2, stagger: 0.1, metaAt: 0.2, metaStagger: 0.08 }

function scrollY() {
  const smoother = ScrollSmoother.get()
  return smoother ? smoother.scrollTop() : window.scrollY
}

function isPhone() {
  return innerWidth <= PHONE_MAX
}

function formatClock(date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/New_York',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date)
  const hour = parts.find((p) => p.type === 'hour')?.value ?? '00'
  const minute = parts.find((p) => p.type === 'minute')?.value ?? '00'
  const offset = -date.getTimezoneOffset() / 60
  const sign = offset >= 0 ? '+' : '−'
  const abs = Math.abs(offset)
  const tz = Number.isInteger(abs) ? `UTC${sign}${abs}` : `UTC${sign}${abs}`
  return { time: `${hour}:${minute}`, tz }
}

export function initBanner(root, waveHost) {
  const section = root.querySelector('.hero')
  const inner = root.querySelector('.hero__inner')
  const what = root.querySelector('.atf-what')
  const statement = root.querySelector('.atf-st')
  const logoBlend = root.querySelector('.hero__logo-blend')
  const silhouette = root.querySelector('.hero__silhouette')
  const clockEl = root.querySelector('[data-banner-clock]')
  const clockTz = root.querySelector('[data-banner-tz]')

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const lineInners = statement ? [...statement.querySelectorAll('.atf-line__in')] : []
  const metaInners = [...root.querySelectorAll('.atf-m__in')]

  let wordmarkSplit = null
  let wmLayers = []
  let loaderDone = !document.documentElement.classList.contains('f-loading')
  let splitReady = false
  let introPlayed = false
  let introTl = null
  let revealFallbackTimer = 0
  let gsapCtx = null

  const wmTargets = () =>
    wmLayers.length ? wmLayers : [logoBlend, silhouette].filter(Boolean)

  const revealAtfCopy = () => {
    if (lineInners.length || metaInners.length) {
      gsap.set([...lineInners, ...metaInners], { clearProps: 'all' })
    }
    root.classList.add('is-hero-copy-ready')
  }

  const revealHeroContent = () => {
    const targets = wmTargets()
    if (targets.length) gsap.set(targets, { clearProps: 'all' })
    revealAtfCopy()
  }

  const scheduleRevealFallback = () => {
    window.clearTimeout(revealFallbackTimer)
    revealFallbackTimer = window.setTimeout(() => {
      revealAtfCopy()
      if (loaderDone && splitReady) revealHeroContent()
    }, 2200)
  }

  const tryIntro = () => {
    if (!loaderDone || !splitReady || introPlayed) return
    const targets = wmTargets()
    if (!targets.length) {
      revealAtfCopy()
      return
    }
    introPlayed = true
    window.clearTimeout(revealFallbackTimer)

    if (reduced) {
      revealHeroContent()
      return
    }

    const runIntro = () => {
      introTl?.kill()
      gsap.set(targets, { yPercent: WM.y, autoAlpha: 0 })
      gsap.set(lineInners, { yPercent: ATF.y })
      gsap.set(metaInners, { yPercent: ATF.y })

      introTl = gsap.timeline({
        defaults: { ease: 'reveal' },
        onComplete: revealHeroContent,
        onInterrupt: revealAtfCopy,
      })
      introTl
        .to(targets, { yPercent: 0, autoAlpha: 1, duration: WM.dur, stagger: WM.stagger }, 0)
        .to(lineInners, { yPercent: 0, duration: ATF.dur, stagger: ATF.stagger }, ATF.at)
        .to(metaInners, { yPercent: 0, duration: ATF.dur, stagger: ATF.metaStagger }, ATF.at + ATF.metaAt)
    }

    if (gsapCtx) gsapCtx.add(runIntro)
    else runIntro()
  }

  const applyWordmarkSplit = (split) => {
    if (!split?.layers) return
    wordmarkSplit = split
    wmLayers = split.layers
    splitReady = true
    if (introPlayed) {
      gsap.set(wmLayers, { yPercent: 0, autoAlpha: 1 })
    } else {
      tryIntro()
    }
    scheduleRevealFallback()
  }

  mountBannerWordmark(section, { onSwap: applyWordmarkSplit }).then((split) => {
    if (split?.layers) {
      applyWordmarkSplit(split)
      return
    }
    splitReady = true
    scheduleRevealFallback()
    tryIntro()
  })

  let wave = null
  if (waveHost && !reduced) {
    wave = mountBannerWave(waveHost)
  } else if (waveHost) {
    waveHost.classList.add('is-live')
  }

  let lastScroll = -1
  const applyScroll = (y, force) => {
    if (!section || !inner) return
    const height = section.offsetHeight || innerHeight
    const clamped = Math.max(0, Math.min(y, height))
    if (!force && clamped === lastScroll) return
    lastScroll = clamped
    const parallax = (clamped * PARALLAX * (isPhone() ? PHONE_PARALLAX : 1)).toFixed(2)
    inner.style.transform = clamped ? `translate3d(0, ${parallax}px, 0)` : ''
    if (what) {
      if (clamped) what.style.setProperty('--hero-y', `${parallax}px`)
      else what.style.removeProperty('--hero-y')
    }
    const fade = (clamped / height - FADE_START) / Math.max(0.001, FADE_END - FADE_START)
    section.style.setProperty('--hero-fade', Math.min(1, Math.max(0, fade)).toFixed(3))
    document.documentElement.classList.toggle('nav-on-hero', clamped < height * 0.94)
  }

  const onScroll = () => applyScroll(scrollY())

  gsapCtx = gsap.context(() => {
    applyScroll(scrollY(), true)

    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: onScroll,
      onRefresh: () => applyScroll(scrollY(), true),
    })

    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => wave?.setActive(self.isActive),
      onRefresh: (self) => wave?.setActive(self.isActive),
    })

    gsap.ticker.add(onScroll)
  }, root)

  const onSmootherReady = () => applyScroll(scrollY(), true)
  window.addEventListener('scrollsmoother:ready', onSmootherReady)

  const tickClock = () => {
    if (!clockEl || !clockTz) return
    const { time, tz } = formatClock(new Date())
    clockEl.textContent = time
    clockTz.textContent = tz
  }
  tickClock()
  const clockTimer = window.setInterval(tickClock, 30_000)

  let introObserver
  if (document.documentElement.classList.contains('f-loading')) {
    introObserver = new MutationObserver(() => {
      if (!document.documentElement.classList.contains('f-loading')) {
        loaderDone = true
        introObserver?.disconnect()
        revealAtfCopy()
        tryIntro()
        scheduleRevealFallback()
      }
    })
    introObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  } else {
    revealAtfCopy()
    scheduleRevealFallback()
  }

  return () => {
    introObserver?.disconnect()
    window.clearInterval(clockTimer)
    window.clearTimeout(revealFallbackTimer)
    window.removeEventListener('scrollsmoother:ready', onSmootherReady)
    introTl?.kill()
    revealAtfCopy()
    gsapCtx?.revert()
    root.classList.remove('is-hero-copy-ready')
    wave?.destroy()
    wordmarkSplit?.destroy?.()
    document.documentElement.classList.remove('nav-on-hero')
    inner && (inner.style.transform = '')
    what?.style.removeProperty('--hero-y')
    section?.style.removeProperty('--hero-fade')
  }
}