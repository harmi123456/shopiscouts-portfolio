import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother)

ScrollTrigger.config({ limitCallbacks: true })

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function isTouchLikeViewport() {
  return (
    window.matchMedia('(pointer: coarse)').matches || window.innerWidth <= 900
  )
}

function scheduleScrollRefresh() {
  requestAnimationFrame(() => {
    ScrollTrigger.refresh()
    window.dispatchEvent(new Event('scrollsmoother:ready'))
  })
}

export function useGsapScroll(pathname = '/') {
  const smootherRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return undefined

    const wrapper = document.querySelector('#smooth-wrapper')
    const content = document.querySelector('#smooth-content')
    if (!wrapper || !content) return undefined

    const touch = isTouchLikeViewport()
    const smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: touch ? 0.95 : 1.28,
      smoothTouch: touch ? 0.18 : 0.14,
      effects: false,
      normalizeScroll: true,
      ignoreMobileResize: true,
    })

    smootherRef.current = smoother
    document.documentElement.classList.add('gsap-smooth-active')
    scheduleScrollRefresh()

    let resizeRaf = 0
    const queueRefresh = () => {
      cancelAnimationFrame(resizeRaf)
      resizeRaf = requestAnimationFrame(() => ScrollTrigger.refresh())
    }

    const ro = new ResizeObserver(queueRefresh)
    ro.observe(content)

    const onWindowResize = () => queueRefresh()
    window.addEventListener('resize', onWindowResize, { passive: true })

    return () => {
      cancelAnimationFrame(resizeRaf)
      ro.disconnect()
      window.removeEventListener('resize', onWindowResize)
      smoother.kill()
      smootherRef.current = null
      document.documentElement.classList.remove('gsap-smooth-active')
    }
  }, [])

  useEffect(() => {
    if (prefersReducedMotion()) return undefined

    const smoother = ScrollSmoother.get()
    if (smoother) {
      smoother.scrollTop(0, false)
    } else {
      window.scrollTo(0, 0)
    }

    scheduleScrollRefresh()
    return undefined
  }, [pathname])

  return null
}