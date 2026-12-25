/** Ease-out quart — smooth deceleration for stat counters */
export function easeOutQuart(t) {
  return 1 - (1 - t) ** 4
}

/**
 * @param {string} value e.g. "10+", "95%", "2+ Years"
 * @returns {{ target: number, suffix: string, decimals: number }}
 */
export function parseStatValue(value) {
  const trimmed = String(value).trim()
  const match = trimmed.match(/^(\d+(?:\.\d+)?)(.*)$/)
  if (!match) {
    return { target: 0, suffix: trimmed, decimals: 0 }
  }
  const numeric = match[1]
  const target = Number.parseFloat(numeric)
  const suffix = match[2]
  const decimals = numeric.includes('.') ? (numeric.split('.')[1]?.length ?? 0) : 0
  return { target, suffix, decimals }
}

export function formatStatValue(progress, { target, suffix, decimals }) {
  const eased = progress * target
  const display =
    decimals > 0 ? eased.toFixed(decimals) : String(Math.round(eased))
  return `${display}${suffix}`
}

/** Zero-state label for SSR/first paint (matches animated start). */
export function zeroStatDisplay(value) {
  return formatStatValue(0, parseStatValue(value))
}

/** Viewport visibility for counters (works with ScrollSmoother transforms). */
export function isResultsStripInView(section) {
  if (!section) return false
  const rect = section.getBoundingClientRect()
  const viewportH = window.innerHeight || document.documentElement.clientHeight
  if (rect.bottom <= 0 || rect.top >= viewportH) return false
  const visiblePx = Math.min(rect.bottom, viewportH) - Math.max(rect.top, 0)
  const minPx = Math.min(72, rect.height * 0.18)
  return visiblePx >= minPx
}

/**
 * @param {HTMLElement[]} elements `.results-strip__value` nodes
 * @param {{ value: string }[]} stats
 */
export function runResultsStripCounters(elements, stats, { duration = 2100, ease = easeOutQuart } = {}) {
  const parsed = stats.map((s) => parseStatValue(s.value))
  const start = performance.now()
  let rafId = 0

  const tick = (now) => {
    const t = Math.min(1, (now - start) / duration)
    const e = ease(t)

    elements.forEach((el, i) => {
      if (!el) return
      el.textContent = formatStatValue(e, parsed[i])
    })

    if (t < 1) {
      rafId = requestAnimationFrame(tick)
    } else {
      elements.forEach((el, i) => {
        if (el) el.textContent = stats[i].value
      })
    }
  }

  elements.forEach((el, i) => {
    if (el) el.textContent = formatStatValue(0, parsed[i])
  })

  rafId = requestAnimationFrame(tick)

  return () => {
    if (rafId) cancelAnimationFrame(rafId)
  }
}