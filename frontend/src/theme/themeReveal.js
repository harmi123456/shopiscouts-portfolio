const REVEAL_MS = 920
const REVEAL_EASE = 'cubic-bezier(0.33, 0.86, 0.2, 1)'
const DISSOLVE_MS = 380
const DISSOLVE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const SETTLE_MS = 460

const REVEAL_BG = {
  light: '#f0ece5',
  dark: '#000000',
}

function revealRadius(x, y) {
  const w = window.innerWidth
  const h = window.innerHeight
  return Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 64)
}

export function getToggleOrigin(event) {
  const el = event?.currentTarget
  if (el?.getBoundingClientRect) {
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  return { x: window.innerWidth * 0.5, y: window.innerHeight * 0.5 }
}

function waitFrames(count = 2) {
  return new Promise((resolve) => {
    let left = count
    const step = () => {
      left -= 1
      if (left <= 0) resolve()
      else requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  })
}

function lockReveal() {
  document.documentElement.classList.add('theme-reveal-active')
}

function unlockReveal() {
  document.documentElement.classList.remove('theme-reveal-active')
}

function beginThemeSettle() {
  const root = document.documentElement
  root.classList.add('theme-settle')
  window.setTimeout(() => root.classList.remove('theme-settle'), SETTLE_MS)
}

async function dissolveOverlay(overlay) {
  overlay.style.transform = 'translate(-50%, -50%) scale(1)'

  if (typeof overlay.animate !== 'function') {
    overlay.style.opacity = '0'
    return
  }

  await new Promise((resolve) => {
    let finished = false
    const done = () => {
      if (finished) return
      finished = true
      resolve()
    }
    const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: DISSOLVE_MS,
      easing: DISSOLVE_EASE,
      fill: 'forwards',
    })
    fade.addEventListener('finish', done, { once: true })
    fade.addEventListener('cancel', done, { once: true })
    window.setTimeout(done, DISSOLVE_MS + 80)
  })
}

async function settleReveal(overlay, onCommit, committedRef) {
  if (!committedRef.done) {
    committedRef.done = true
    onCommit?.()
  }

  await waitFrames(4)
  await dissolveOverlay(overlay)
  overlay.remove()
  unlockReveal()
  beginThemeSettle()
}

export function playThemeReveal({ origin, nextTheme, onCommit }) {
  if (typeof document === 'undefined') {
    onCommit?.()
    return Promise.resolve()
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    onCommit?.()
    return Promise.resolve()
  }

  const { x, y } = origin
  const rEnd = revealRadius(x, y)
  const diameter = rEnd * 2
  const committedRef = { done: false }

  lockReveal()

  const overlay = document.createElement('div')
  overlay.className = 'theme-reveal'
  overlay.setAttribute('aria-hidden', 'true')
  overlay.style.left = `${x}px`
  overlay.style.top = `${y}px`
  overlay.style.width = `${diameter}px`
  overlay.style.height = `${diameter}px`
  overlay.style.background = REVEAL_BG[nextTheme] ?? REVEAL_BG.dark
  document.body.appendChild(overlay)

  let settling = false

  const maybeCommitDuringReveal = (anim) => {
    if (committedRef.done || !anim) return
    const progress =
      typeof anim.currentTime === 'number' && REVEAL_MS > 0 ? anim.currentTime / REVEAL_MS : 0
    if (progress >= 0.9) {
      committedRef.done = true
      onCommit?.()
    }
  }

  const finish = async (anim) => {
    if (settling) return
    settling = true
    await settleReveal(overlay, onCommit, committedRef)
  }

  if (typeof overlay.animate !== 'function') {
    committedRef.done = true
    onCommit?.()
    return finish(null)
  }

  const anim = overlay.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0)', opacity: 1 },
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
    ],
    {
      duration: REVEAL_MS,
      easing: REVEAL_EASE,
      fill: 'forwards',
    },
  )

  const trackCommit = () => {
    if (settling) return
    maybeCommitDuringReveal(anim)
    if (anim.playState === 'running' || anim.playState === 'pending') {
      requestAnimationFrame(trackCommit)
    }
  }
  requestAnimationFrame(trackCommit)

  return new Promise((resolve) => {
    let done = false
    const complete = async () => {
      if (done) return
      done = true
      await finish(anim)
      resolve()
    }

    anim.addEventListener('finish', complete, { once: true })
    anim.addEventListener('cancel', complete, { once: true })
    window.setTimeout(complete, REVEAL_MS + 160)
  })
}