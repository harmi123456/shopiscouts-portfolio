import { useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  RESULTS_STRIP_EYEBROW,
  RESULTS_STRIP_NOTE,
  RESULTS_STRIP_STATS,
} from './resultsStripData.js'
import {
  isResultsStripInView,
  runResultsStripCounters,
  zeroStatDisplay,
} from './resultsStripCounter.js'
import './ResultsStrip.css'

const COUNTERS_DONE_ATTR = 'data-results-counters-done'

export default function ResultsStrip() {
  const sectionRef = useRef(null)
  const valueRefs = useRef([])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const setFinal = () => {
      valueRefs.current.forEach((el, i) => {
        if (el) el.textContent = RESULTS_STRIP_STATS[i].value
      })
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setFinal()
      section.setAttribute(COUNTERS_DONE_ATTR, 'true')
      return undefined
    }

    if (section.getAttribute(COUNTERS_DONE_ATTR) === 'true') {
      setFinal()
      return undefined
    }

    let cancelAnim = () => {}
    let started = false

    const startCounters = () => {
      if (started || section.getAttribute(COUNTERS_DONE_ATTR) === 'true') return
      if (!isResultsStripInView(section)) return

      started = true
      section.setAttribute(COUNTERS_DONE_ATTR, 'true')
      io.disconnect()
      detachScroll()
      cancelAnim = runResultsStripCounters(valueRefs.current, RESULTS_STRIP_STATS)
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry?.isIntersecting) startCounters()
      },
      {
        root: null,
        threshold: [0, 0.12, 0.2, 0.35],
        rootMargin: '0px 0px 0px 0px',
      },
    )

    io.observe(section)

    let scrollBound = false
    const onScroll = () => startCounters()

    const attachScroll = () => {
      if (scrollBound) return
      scrollBound = true
      ScrollTrigger.addEventListener('scroll', onScroll)
      ScrollTrigger.addEventListener('scrollEnd', onScroll)
    }

    const detachScroll = () => {
      if (!scrollBound) return
      scrollBound = false
      ScrollTrigger.removeEventListener('scroll', onScroll)
      ScrollTrigger.removeEventListener('scrollEnd', onScroll)
    }

    const onSmootherReady = () => {
      attachScroll()
      onScroll()
    }

    if (document.documentElement.classList.contains('gsap-smooth-active')) {
      attachScroll()
      requestAnimationFrame(() => startCounters())
    } else {
      window.addEventListener('scrollsmoother:ready', onSmootherReady, { once: true })
    }

    return () => {
      io.disconnect()
      detachScroll()
      window.removeEventListener('scrollsmoother:ready', onSmootherReady)
      cancelAnim()
    }
  }, [])

  return (
    <section
      className="results-strip"
      id="results"
      ref={sectionRef}
      aria-labelledby="results-strip-title"
    >
      <div className="page-container results-strip__inner">
        <header className="results-strip__head" data-section-reveal>
          <p className="section-eyebrow results-strip__eyebrow">{RESULTS_STRIP_EYEBROW}</p>
          <h2 id="results-strip-title" className="section-heading results-strip__title">
            Outcomes at a glance
          </h2>
          <p className="results-strip__note">{RESULTS_STRIP_NOTE}</p>
        </header>
        <ul className="results-strip__grid" data-section-reveal aria-label="Illustrative statistics">
          {RESULTS_STRIP_STATS.map((stat, index) => (
            <li key={stat.label} className="results-strip__stat" data-results-stat>
              <p
                className="results-strip__value"
                ref={(el) => {
                  valueRefs.current[index] = el
                }}
              >
                {zeroStatDisplay(stat.value)}
              </p>
              <p className="results-strip__label">{stat.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}