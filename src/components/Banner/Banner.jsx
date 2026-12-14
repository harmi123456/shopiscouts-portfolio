import { useEffect, useRef } from 'react'
import { initBanner } from './bannerMotion.js'
import './Banner.css'

export default function Banner() {
  const rootRef = useRef(null)
  const waveRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    return initBanner(root, waveRef.current)
  }, [])

  return (
    <div className="banner-root" ref={rootRef}>
      <section className="hero" id="hero" aria-label="Introduction">
        <div className="hero__inner">
          <div className="hero__logo-blend" aria-hidden="true">
            <div className="hero__wordmark" />
          </div>
          <div className="hero__silhouette" aria-hidden="true" />
          <div className="hero__gradient">
            <div className="hero__wave" ref={waveRef} data-paper-shader="" aria-hidden="true" />
          </div>
          <h1 className="sr-only">Jay Varmora — UX/UI, web, app and product design studio</h1>
        </div>
        <div className="hero__fade" aria-hidden="true" />
      </section>
      <div className="atf-what-box">
        <div className="atf-what">
          <p className="atf-st">
            <span className="atf-line">
              <span className="atf-lmask">
                <span className="atf-line__in">I design and build websites</span>
              </span>
            </span>
            <span className="atf-line">
              <span className="atf-lmask">
                <span className="atf-line__in">and digital products.</span>
              </span>
            </span>
          </p>
          <div className="atf-meta">
            <p className="atf-meta__l">
              <span className="atf-m">
                <span className="atf-m__in">
                  <time data-banner-clock>00:00</time>{' '}
                  <span data-banner-tz>UTC−5</span> Fairfield County, CT
                </span>
              </span>
            </p>
            <p className="atf-meta__l">
              <span className="atf-m">
                <span className="atf-m__in">
                  <span className="atf-dot" aria-hidden="true" />
                  Open to new projects.
                </span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}