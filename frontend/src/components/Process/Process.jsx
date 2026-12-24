import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { openContactDrawer } from '../Contact/contactDrawerBus.js'
import { PROCESS_STEPS, PROCESS_SUBTITLE, PROCESS_TITLE } from './processData.js'
import { transitionProcessSlide } from './processSliderMotion.js'
import './Process.css'

function ProcessArrow({ direction }) {
  return (
    <svg
      className={`process__arrow process__arrow--${direction}`}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M11.339 10 6.047 4.708l1.414-1.414L14.167 10l-6.706 6.706-1.414-1.414z"
        clipRule="evenodd"
      />
    </svg>
  )
}

export default function Process() {
  const sliderId = useId()
  const reduced = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const desktopPanelRef = useRef(null)
  const mobileTrackRef = useRef(null)
  const cardRef = useRef(null)
  const scrollRaf = useRef(0)
  const transitioning = useRef(false)
  const swipeStart = useRef(null)
  const goToRef = useRef(() => {})
  const activeRef = useRef(0)
  const [active, setActive] = useState(0)
  const [desktopIndex, setDesktopIndex] = useState(0)
  const count = PROCESS_STEPS.length

  const scrollMobileTo = useCallback((index) => {
    const track = mobileTrackRef.current
    if (!track || window.matchMedia('(min-width: 1024px)').matches) return
    const slide = track.querySelector('.process__mobile-slide')
    if (!slide) return
    const w = slide.offsetWidth + 32
    track.scrollTo({ left: index * w, behavior: reduced.current ? 'auto' : 'smooth' })
  }, [])

  const goTo = useCallback(
    (index) => {
      const next = ((index % count) + count) % count
      if (next === active || transitioning.current) return

      transitioning.current = true
      setActive(next)
      scrollMobileTo(next)

      const panel = desktopPanelRef.current
      const desktop = window.matchMedia('(min-width: 1024px)').matches

      if (!desktop) {
        setDesktopIndex(next)
      }

      void transitionProcessSlide(
        desktop ? panel : null,
        reduced.current,
        () => {
          flushSync(() => setDesktopIndex(next))
        },
      ).finally(() => {
        transitioning.current = false
      })
    },
    [active, count, scrollMobileTo],
  )

  const goPrev = useCallback(() => goTo(active - 1), [active, goTo])
  const goNext = useCallback(() => goTo(active + 1), [active, goTo])

  goToRef.current = goTo
  activeRef.current = active

  useEffect(() => {
    const card = cardRef.current
    if (!card) return undefined

    const mobileMq = window.matchMedia('(max-width: 1023.98px)')
    const SWIPE_MIN_PX = 48
    const AXIS_DOMINANCE = 1.35

    const isMobile = () => mobileMq.matches

    const onTouchStart = (e) => {
      if (!isMobile() || e.touches.length !== 1) return
      const t = e.touches[0]
      const track = mobileTrackRef.current
      swipeStart.current = {
        x: t.clientX,
        y: t.clientY,
        scrollLeft: track?.scrollLeft ?? 0,
      }
    }

    const onTouchEnd = (e) => {
      const start = swipeStart.current
      swipeStart.current = null
      if (!start || !isMobile()) return
      const track = mobileTrackRef.current
      if (track && Math.abs(track.scrollLeft - start.scrollLeft) > 24) return
      const t = e.changedTouches[0]
      const dx = t.clientX - start.x
      const dy = t.clientY - start.y
      if (Math.abs(dx) < SWIPE_MIN_PX) return
      if (Math.abs(dx) < Math.abs(dy) * AXIS_DOMINANCE) return
      const idx = activeRef.current
      if (dx < 0) goToRef.current(idx + 1)
      else goToRef.current(idx - 1)
    }

    const onTouchCancel = () => {
      swipeStart.current = null
    }

    card.addEventListener('touchstart', onTouchStart, { passive: true })
    card.addEventListener('touchend', onTouchEnd, { passive: true })
    card.addEventListener('touchcancel', onTouchCancel, { passive: true })

    return () => {
      card.removeEventListener('touchstart', onTouchStart)
      card.removeEventListener('touchend', onTouchEnd)
      card.removeEventListener('touchcancel', onTouchCancel)
    }
  }, [])

  useEffect(() => {
    const track = mobileTrackRef.current
    if (!track) return undefined

    const syncFromScroll = () => {
      cancelAnimationFrame(scrollRaf.current)
      scrollRaf.current = requestAnimationFrame(() => {
        const slide = track.querySelector('.process__mobile-slide')
        if (!slide) return
        const w = slide.offsetWidth + 32
        if (w <= 0) return
        const idx = Math.max(0, Math.min(count - 1, Math.round(track.scrollLeft / w)))
        setActive(idx)
        setDesktopIndex(idx)
      })
    }

    track.addEventListener('scroll', syncFromScroll, { passive: true })
    return () => {
      track.removeEventListener('scroll', syncFromScroll)
      cancelAnimationFrame(scrollRaf.current)
    }
  }, [count])

  const desktopStep = PROCESS_STEPS[desktopIndex]

  return (
    <section className="process" id="process" aria-labelledby="process-heading">
      <div className="process__container page-container">
        <header className="process__head" data-section-reveal>
          <p className="process__eyebrow">Process</p>
          <h2 id="process-heading" className="process__title">
            {PROCESS_TITLE}
          </h2>
          <p className="process__sub">{PROCESS_SUBTITLE}</p>
        </header>

        <div
          ref={cardRef}
          className="process__card"
          role="region"
          aria-roledescription="carousel"
          aria-label="Process steps"
        >
          <div className="process__dots process__dots--side" aria-hidden="true">
            {PROCESS_STEPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={`process__dot${i === active ? ' is-active' : ''}`}
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => goTo(i)}
              />
            ))}
          </div>

          <div className="process__labels" role="tablist" aria-label="Process steps">
            {PROCESS_STEPS.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                className={`process__label${i === active ? ' is-active' : ''}`}
                aria-selected={i === active}
                onClick={() => goTo(i)}
              >
                {s.title}
              </button>
            ))}
          </div>

          <div className="process__nav">
            <button
              type="button"
              className="process__nav-btn"
              aria-label="Previous step"
              onClick={goPrev}
            >
              <ProcessArrow direction="prev" />
            </button>
            <button
              type="button"
              className="process__nav-btn"
              aria-label="Next step"
              onClick={goNext}
            >
              <ProcessArrow direction="next" />
            </button>
          </div>

          <div className="process__desktop" ref={desktopPanelRef} aria-live="polite">
            <h3 className="process__slide-title" data-process-slide-title>
              <span className="process__slide-num" data-process-num aria-hidden="true">
                {desktopStep.id}
              </span>
              <span data-process-title>{desktopStep.title}</span>
            </h3>
            <div
              className={`process__visual process__visual--${desktopStep.id}`}
              data-process-slide-visual
              aria-hidden="true"
            />
            <div className="process__slide-copy" data-process-slide-copy>
              <p data-process-copy>{desktopStep.text}</p>
            </div>
          </div>

          <div className="process__mobile">
            <div className="process__mobile-track" ref={mobileTrackRef}>
              {PROCESS_STEPS.map((s, i) => (
                <article
                  key={s.id}
                  className="process__mobile-slide"
                  id={`${sliderId}-slide-${i}`}
                  aria-hidden={i !== active}
                >
                  <h3 className="process__slide-title process__slide-title--center">
                    <span className="process__slide-num" aria-hidden="true">
                      {s.id}
                    </span>
                    {s.title}
                  </h3>
                  <div
                    className={`process__visual process__visual--mobile process__visual--${s.id}`}
                    aria-hidden="true"
                  />
                  <p className="process__mobile-text">{s.text}</p>
                </article>
              ))}
            </div>
            <div className="process__dots process__dots--mobile" role="tablist" aria-label="Steps">
              {PROCESS_STEPS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  className={`process__dot${i === active ? ' is-active' : ''}`}
                  aria-selected={i === active}
                  aria-label={`Step ${s.id}: ${s.title}`}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="process__cta-wrap">
          <button
            type="button"
            className="process__cta site-btn--motion"
            onClick={() => openContactDrawer()}
          >
            Start a project
          </button>
        </div>
      </div>
    </section>
  )
}