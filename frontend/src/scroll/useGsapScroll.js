import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

export function useGsapScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return undefined

    const wrapper = document.querySelector('#smooth-wrapper')
    const content = document.querySelector('#smooth-content')
    if (!wrapper || !content) return undefined

    const touch = matchMedia('(pointer: coarse)').matches || innerWidth <= 749
    const smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: touch ? 1 : 1.15,
      smoothTouch: touch ? 0.14 : 0.12,
      effects: false,
      normalizeScroll: true,
      ignoreMobileResize: true,
    })

    document.documentElement.classList.add('gsap-smooth-active')
    window.dispatchEvent(new Event('scrollsmoother:ready'))

    const ro = new ResizeObserver(() => {
      ScrollTrigger.refresh()
    })
    ro.observe(content)
    ro.observe(document.body)

    requestAnimationFrame(() => ScrollTrigger.refresh())
    requestAnimationFrame(() => window.dispatchEvent(new Event('scrollsmoother:ready')))

    return () => {
      ro.disconnect()
      smoother?.kill()
      document.documentElement.classList.remove('gsap-smooth-active')
    }
  }, [])
}