const SELECTOR = '[data-section-reveal], [data-proof-reveal]'

export function initSectionReveal() {
  const items = [...document.querySelectorAll(SELECTOR)]
  if (!items.length) return () => {}

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced) {
    items.forEach((el) => el.classList.add('is-in'))
    return () => {}
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-in')
        io.unobserve(entry.target)
      })
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  )

  items.forEach((el) => io.observe(el))

  return () => io.disconnect()
}