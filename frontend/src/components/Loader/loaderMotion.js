import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'

gsap.registerPlugin(CustomEase)
CustomEase.create('hesitate', '0.65,0.01,0.05,0.99')

const BLOCK_KEYS = new Set([
  ' ',
  'ArrowDown',
  'ArrowUp',
  'PageDown',
  'PageUp',
  'Home',
  'End',
])

const WEIGHTS = {
  dom: 0.08,
  fonts: 0.17,
  boot: 0.2,
  images: 0.2,
  hero: 0.15,
  ribbon: 0.2,
}

const PROGRESS_EASE = { duration: 0.6, ease: 'power2.out' }
const FINISH_EASE = { duration: 0.2, ease: 'power1.out' }
const LABEL_IN = {
  from: 125,
  duration: 0.6,
  ease: 'hesitate',
  stagger: 0.02,
  delay: 0.1,
}
const LABEL_SWAP = {
  at: 0.05,
  yPercent: -125,
  duration: 0.4,
  inDuration: 0.6,
  stagger: 0.02,
}
const REDUCED_EXIT = {
  labelsAt: 0.15,
  revealAt: 0.45,
  fade: 0.5,
  ease: 'power1.inOut',
}
const FORCE_MS = 10000
const SHEET_LAG = { v: 0, duration: 2.2, ease: 'hesitate' }

function splitLabel(el) {
  const text = el.textContent ?? ''
  el.textContent = ''
  const chars = []
  for (const ch of text) {
    const inner = document.createElement('span')
    inner.className = 'f-ld__char'
    inner.textContent = ch
    const mask = document.createElement('span')
    mask.className = 'f-ld__mask'
    mask.appendChild(inner)
    el.appendChild(mask)
    chars.push(inner)
  }
  return chars
}

function weightedTotal(progress, forceComplete) {
  const values = forceComplete
    ? Object.fromEntries(Object.keys(WEIGHTS).map((key) => [key, 1]))
    : progress
  return Object.keys(WEIGHTS).reduce((sum, key) => sum + WEIGHTS[key] * (values[key] ?? 0), 0)
}

function waitImage(img) {
  return new Promise((resolve) => {
    const done = () => {
      Promise.race([
        Promise.resolve(img.decode?.() ?? undefined).catch(() => {}),
        new Promise((r) => window.setTimeout(r, 2000)),
      ]).finally(resolve)
    }
    if (img.complete) {
      done()
      return
    }
    const finish = () => done()
    img.addEventListener('load', finish, { once: true })
    img.addEventListener('error', finish, { once: true })
  })
}

function trackImages(report) {
  const lcpUrl = '/assets/about/head.webp'
  const isLcpHero = (img) => {
    const src = img.currentSrc || img.src || ''
    return src.includes('head.webp') || src.includes('head.png')
  }

  const images = [...document.images].filter(
    (img) => img.loading !== 'lazy' && !img.closest('.f-ld'),
  )
  if (!images.length) {
    report('images', 1)
    return () => {}
  }

  const heroImage = images.find(isLcpHero)
  const otherImages = images.filter((img) => !isLcpHero(img))

  let done = 0
  let settled = false
  const forceDone = () => {
    if (settled) return
    settled = true
    report('images', 1)
  }
  const tick = () => {
    done += 1
    const total = (heroImage ? 1 : 0) + otherImages.length
    report('images', total ? done / total : 1)
    if (done >= total) forceDone()
  }
  const safety = window.setTimeout(forceDone, 3200)

  const heroPromise = heroImage
    ? waitImage(heroImage).then(tick)
    : Promise.resolve().then(() => {
        const preload = new Image()
        preload.src = lcpUrl
        return waitImage(preload).then(tick)
      })

  void Promise.all([
    heroPromise,
    ...otherImages.map((img) => waitImage(img).then(tick)),
  ]).catch(forceDone)
  return () => window.clearTimeout(safety)
}

function trackFonts(report) {
  if (!document.fonts) {
    report('fonts', 1)
    return () => {}
  }
  let settled = false
  const finish = () => {
    if (settled) return
    settled = true
    report('fonts', 1)
  }
  const safety = window.setTimeout(finish, 1400)
  void Promise.race([
    document.fonts.ready,
    new Promise((resolve) => window.setTimeout(resolve, 1400)),
  ])
    .then(finish)
    .catch(finish)
  return () => {
    settled = true
    window.clearTimeout(safety)
  }
}

function lockScroll() {
  const blockWheel = (event) => {
    event.preventDefault()
    event.stopPropagation()
  }
  const blockKey = (event) => {
    if (BLOCK_KEYS.has(event.key)) event.preventDefault()
  }
  const opts = { capture: true, passive: false }
  addEventListener('wheel', blockWheel, opts)
  addEventListener('touchmove', blockWheel, opts)
  addEventListener('keydown', blockKey, true)
  return () => {
    removeEventListener('wheel', blockWheel, opts)
    removeEventListener('touchmove', blockWheel, opts)
    removeEventListener('keydown', blockKey, true)
  }
}

export function runLoader(root, { onDone }) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const html = document.documentElement
  const bar = root.querySelector('.f-ld__bar')
  const fill = root.querySelector('.f-ld__mark-fill')
  const countEl = root.querySelector('.f-ld__num')
  const labels = [...root.querySelectorAll('.f-ld__label')]
  const panel = root.querySelector('.f-ld__panel')
  const sheet = root.querySelector('.f-ld__sheet')
  const content = root.querySelector('.f-ld__content')

  const progress = { v: 0 }
  const sheetLag = { v: 0 }
  const panelShift = { v: 0 }
  const sheetShift = { v: 0 }

  let phase = 'loading'
  let displayed = 0
  let finishing = false
  let forced = false
  let exitTween = null
  const started = performance.now()

  const state = {
    dom: 0,
    fonts: 0,
    boot: 0,
    images: 0,
    hero: 0,
    ribbon: 1,
  }

  const report = (key, value) => {
    state[key] = Math.max(state[key], Math.min(1, value))
    syncProgressTween()
  }

  const unlockScroll = lockScroll()
  html.classList.add('f-loading')
  root.removeAttribute('hidden')
  root.setAttribute('aria-hidden', 'false')
  scrollTo(0, 0)

  const updateVisual = () => {
    const mix = Math.min(progress.v, sheetLag.v)
    gsap.set(bar, { scaleX: mix })
    gsap.set(fill, {
      clipPath: `inset(0% ${((1 - mix) * 100).toFixed(2)}% 0% 0%)`,
    })
    const next = Math.max(displayed, Math.round(100 * mix))
    if (next !== displayed) {
      displayed = next
      countEl.textContent = String(next).padStart(3, '0')
      root.setAttribute('aria-valuenow', String(next))
    }
  }

  const syncProgressTween = () => {
    if (phase !== 'loading') return
    const target = weightedTotal(state, forced)
    gsap.to(progress, {
      v: target,
      ...PROGRESS_EASE,
      overwrite: true,
    })
  }

  const tryFinish = () => {
    if (phase !== 'loading') return
    if (!forced && performance.now() - started >= FORCE_MS) {
      forced = true
      for (const key of Object.keys(state)) report(key, 1)
    }
    const target = weightedTotal(state, forced)
    const values = forced
      ? Object.fromEntries(Object.keys(WEIGHTS).map((key) => [key, 1]))
      : state
    if (Object.values(values).every((value) => value >= 1)) {
      if (!finishing) {
        finishing = true
        gsap.to(progress, { v: 1, ...FINISH_EASE, overwrite: true })
      }
      if (sheetLag.v < 0.995) {
        gsap.to(sheetLag, {
          v: 1,
          duration: Math.min(0.55, SHEET_LAG.duration),
          ease: 'power2.out',
          overwrite: true,
        })
      }
    }
    if (Math.min(progress.v, sheetLag.v) >= 0.995 && target >= 0.995) {
      startExit()
    }
  }

  const loadingChars = labels[0] ? splitLabel(labels[0]) : []
  const readyChars = labels[1] ? splitLabel(labels[1]) : []

  const revealSite = () => {
    phase = 'gone'
    html.classList.remove('f-loading')
    gsap.set([panel, sheet], { clearProps: 'transform' })
    unlockScroll()
    onDone?.()
  }

  let exiting = false

  const startExit = () => {
    if (phase !== 'loading' || exiting) return
    exiting = true
    phase = 'exit'
    updateVisual()
    gsap.ticker.remove(tick)

    const onPanel = () => {
      const unit = innerHeight / 100
      const sheetY = Math.min(sheetShift.v, panelShift.v + 7)
      gsap.set(panel, { y: panelShift.v * unit })
      gsap.set(sheet, { y: sheetY * unit })
    }

    if (reduced) {
      exitTween = gsap
        .timeline({ onComplete: revealSite })
        .set(labels[0], { visibility: 'hidden' }, REDUCED_EXIT.labelsAt)
        .set(labels[1], { visibility: 'visible' }, REDUCED_EXIT.labelsAt)
        .to(
          root,
          { autoAlpha: 0, duration: REDUCED_EXIT.fade, ease: REDUCED_EXIT.ease },
          REDUCED_EXIT.revealAt,
        )
      return
    }

    exitTween = gsap
      .timeline({ defaults: { ease: 'hesitate' }, onComplete: revealSite })
      .to(
        loadingChars,
        {
          yPercent: LABEL_SWAP.yPercent,
          autoAlpha: 0,
          duration: LABEL_SWAP.duration,
          stagger: LABEL_SWAP.stagger,
        },
        LABEL_SWAP.at,
      )
      .to(
        readyChars,
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: LABEL_SWAP.inDuration,
          stagger: LABEL_SWAP.stagger,
        },
        LABEL_SWAP.at,
      )
      .addLabel('hide', 0.5)
      .to(content, { autoAlpha: 0, duration: 0.5 }, 'hide')
      .to(bar, { scaleX: 0, transformOrigin: '100% 50%', duration: 0.5 }, 'hide')
      .to(panelShift, { v: -101, duration: 1, onUpdate: onPanel }, 'hide')
      .to(sheetShift, { v: -101, duration: 1, onUpdate: onPanel }, 'hide+=0.1')
  }

  const tick = () => {
    if (phase !== 'loading') return
    updateVisual()
    tryFinish()
  }

  gsap.ticker.add(tick)

  gsap.to(sheetLag, {
    v: 1,
    duration: SHEET_LAG.duration,
    ease: SHEET_LAG.ease,
  })

  if (reduced) {
    gsap.set(labels[0], { visibility: 'visible' })
  } else {
    gsap.set([...loadingChars, ...readyChars], {
      yPercent: LABEL_IN.from,
      autoAlpha: 0,
    })
    gsap.set(labels, { visibility: 'visible' })
    gsap.to(loadingChars, {
      yPercent: 0,
      autoAlpha: 1,
      duration: LABEL_IN.duration,
      ease: LABEL_IN.ease,
      stagger: LABEL_IN.stagger,
      delay: LABEL_IN.delay,
    })
  }

  report('dom', 1)
  const untrackImages = trackImages(report)
  const untrackFonts = trackFonts(report)

  const onBoot = () => {
    report('boot', 1)
    report('hero', 1)
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onBoot, { once: true })
  } else {
    requestAnimationFrame(onBoot)
  }

  return () => {
    untrackFonts?.()
    untrackImages?.()
    gsap.ticker.remove(tick)
    exitTween?.kill()
    gsap.killTweensOf([progress, sheetLag, panelShift, sheetShift, bar, fill, root, panel, sheet])
    unlockScroll()
    html.classList.remove('f-loading')
  }
}