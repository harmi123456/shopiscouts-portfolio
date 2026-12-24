import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { CustomEase } from 'gsap/CustomEase'
import { initLatestWorkGl } from './latestWorkGl.js'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, CustomEase)

const SCROLLER = '#smooth-wrapper'

function getScroller() {
  return ScrollSmoother.get() ? SCROLLER : undefined
}
CustomEase.create('lwReveal', '0.11,0.06,0.18,1')

export function initLatestWork(root) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const track = root.querySelector('.latest-work__track')
  const heading = root.querySelector('.latest-work__heading')
  const projects = track ? [...track.querySelectorAll('.latest-work__proj')] : []
  const caps = projects.map((p) => p.querySelector('.latest-work__cap')).filter(Boolean)

  if (!track || !projects.length) return () => {}

  const cleanups = []
  root.classList.toggle('latest-work--live', !reduced)

  if (!reduced) {
    cleanups.push(initLatestWorkGl(root))

    if (heading) {
      const headTween = gsap.fromTo(
        heading,
        { yPercent: 24, autoAlpha: 0 },
        {
          yPercent: 0,
          autoAlpha: 1,
          duration: 1.15,
          ease: 'lwReveal',
          immediateRender: true,
          scrollTrigger: {
            trigger: root,
            scroller: getScroller(),
            start: 'top 92%',
            once: true,
            toggleActions: 'play none none none',
          },
        },
      )
      cleanups.push(() => headTween.scrollTrigger?.kill())
    }

    requestAnimationFrame(() => ScrollTrigger.refresh())
  } else {
    projects.forEach((proj) => {
      proj.style.transform = ''
    })
    caps.forEach((cap) => {
      cap.style.opacity = '1'
    })
  }

  return () => {
    cleanups.forEach((fn) => fn())
    root.classList.remove('latest-work--live')
    projects.forEach((proj) => {
      proj.style.transform = ''
    })
    caps.forEach((cap) => {
      cap.style.opacity = ''
    })
    if (heading) gsap.killTweensOf(heading)
  }
}
