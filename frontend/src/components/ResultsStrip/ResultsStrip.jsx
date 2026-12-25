import { useEffect, useRef } from 'react'
import {
  RESULTS_STRIP_EYEBROW,
  RESULTS_STRIP_NOTE,
  RESULTS_STRIP_STATS,
} from './resultsStripData.js'
import {
  formatStatValue,
  parseStatValue,
  runResultsStripCounters,
} from './resultsStripCounter.js'
import './ResultsStrip.css'

export default function ResultsStrip() {
  const sectionRef = useRef(null)
  const valueRefs = useRef([])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined

    const parsed = RESULTS_STRIP_STATS.map((s) => parseStatValue(s.value))

    const setInitial = () => {
      valueRefs.current.forEach((el, i) => {
        if (el) el.textContent = formatStatValue(0, parsed[i])
      })
    }

    const setFinal = () => {
      valueRefs.current.forEach((el, i) => {
        if (el) el.textContent = RESULTS_STRIP_STATS[i].value
      })
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setFinal()
      return undefined
    }

    setInitial()

    let cancelAnim = () => {}
    let started = false

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry?.isIntersecting || started) return
        started = true
        io.disconnect()
        cancelAnim = runResultsStripCounters(valueRefs.current, RESULTS_STRIP_STATS)
      },
      { threshold: 0.22, rootMargin: '0px 0px -4% 0px' },
    )

    io.observe(section)

    return () => {
      io.disconnect()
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
                {stat.value}
              </p>
              <p className="results-strip__label">{stat.label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}