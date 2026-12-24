import gsap from 'gsap'

function slideParts(panel) {
  if (!panel) return []
  return [
    panel.querySelector('[data-process-slide-title]'),
    panel.querySelector('[data-process-slide-visual]'),
    panel.querySelector('[data-process-slide-copy]'),
  ].filter(Boolean)
}

export function applyProcessStep(panel, step) {
  if (!panel || !step) return
  const num = panel.querySelector('[data-process-num]')
  const title = panel.querySelector('[data-process-title]')
  const copy = panel.querySelector('[data-process-copy]')
  const visual = panel.querySelector('[data-process-slide-visual]')

  if (num) num.textContent = step.id
  if (title) title.textContent = step.title
  if (copy) copy.textContent = step.text
  if (visual) {
    visual.className = `process__visual process__visual--${step.id}`
    visual.setAttribute('data-process-slide-visual', '')
  }
}

export function transitionProcessSlide(panel, reduced, onContentSwap) {
  return new Promise((resolve) => {
    if (!panel) {
      resolve()
      return
    }
    const parts = slideParts(panel)
    gsap.killTweensOf(parts)

    const swapContent = () => {
      if (typeof onContentSwap === 'function') onContentSwap()
    }

    if (reduced) {
      swapContent()
      gsap.set(parts, { autoAlpha: 1, y: 0 })
      resolve()
      return
    }

    gsap.to(parts, {
      autoAlpha: 0,
      y: 14,
      duration: 0.28,
      stagger: 0.045,
      ease: 'power2.in',
      onComplete: () => {
        swapContent()
        gsap.fromTo(
          parts,
          { autoAlpha: 0, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.07,
            ease: 'power2.out',
            onComplete: resolve,
          },
        )
      },
    })
  })
}