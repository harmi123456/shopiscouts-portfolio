import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CustomEase } from 'gsap/CustomEase'
import { wrapAboutLedeWords } from './aboutLedeWords.js'

gsap.registerPlugin(ScrollTrigger, CustomEase)
CustomEase.create('abReveal', '0.11,0.06,0.18,1')

export function initAbout(root) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const lede = root.querySelector('.about__lede')
  const ledeIn = root.querySelector('.about__lede-in')
  const paras = [...root.querySelectorAll('.about__para')]
  const more = root.querySelector('.about__more')
  const cleanups = []

  const bodyTargets = [...paras, more].filter(Boolean)
  const ledeWords = ledeIn ? wrapAboutLedeWords(ledeIn) : []

  if (reduced) {
    if (lede) gsap.set(lede, { clearProps: 'opacity,transform' })
    if (ledeWords.length) gsap.set(ledeWords, { clearProps: 'opacity,transform' })
    gsap.set(bodyTargets, { clearProps: 'all' })
  } else if (lede && ledeWords.length) {
    gsap.set(lede, { opacity: 1, y: 0 })
    gsap.set(ledeWords, { opacity: 0.24, y: 14 })
    gsap.set(bodyTargets, { y: 8, autoAlpha: 0 })

    const ledeTween = gsap.to(ledeWords, {
      opacity: 1,
      y: 0,
      ease: 'none',
      stagger: {
        each: 0.055,
        from: 'start',
      },
      scrollTrigger: {
        trigger: lede,
        start: 'top 90%',
        end: 'top 38%',
        scrub: 0.75,
      },
    })

    const bodyTween = gsap.to(bodyTargets, {
      y: 0,
      autoAlpha: 1,
      duration: 1.1,
      stagger: 0.12,
      ease: 'abReveal',
      scrollTrigger: {
        trigger: root,
        start: 'top 88%',
        once: true,
        toggleActions: 'play none none none',
      },
    })

    cleanups.push(() => {
      ledeTween.scrollTrigger?.kill()
      bodyTween.scrollTrigger?.kill()
      gsap.killTweensOf([...ledeWords, ...bodyTargets])
    })
  }

  requestAnimationFrame(() => ScrollTrigger.refresh())

  return () => {
    cleanups.forEach((fn) => fn())
    if (lede) {
      lede.style.opacity = ''
      lede.style.transform = ''
    }
    ledeWords.forEach((el) => {
      el.style.opacity = ''
      el.style.transform = ''
    })
    bodyTargets.forEach((el) => {
      el.style.opacity = ''
      el.style.transform = ''
    })
  }
}