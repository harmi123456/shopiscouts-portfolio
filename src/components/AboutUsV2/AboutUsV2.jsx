import { useEffect, useRef } from 'react'
import { ABOUT_US_V2_CAPABILITIES, ABOUT_US_V2_CAPS_TITLE } from './aboutUsV2Data.js'
import { initAboutUsV2 } from './aboutUsV2Motion.js'
import './AboutUsV2.css'

export default function AboutUsV2() {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    return initAboutUsV2(root)
  }, [])

  return (
    <section
      className="about-us-v2 about-us-v2--caps"
      id="about-us-v2"
      ref={rootRef}
      aria-labelledby="about-us-v2-caps-title"
    >
      <div className="about-us-v2__caps">
        <div className="about-us-v2__caps-stage">
          <div className="about-us-v2__caps-head">
            <h2 id="about-us-v2-caps-title">{ABOUT_US_V2_CAPS_TITLE}</h2>
            <p className="about-us-v2__caps-count" aria-live="polite">
              <span data-caps-index>1</span> of {ABOUT_US_V2_CAPABILITIES.length}
            </p>
          </div>

          <div className="about-us-v2__caps-list">
            {ABOUT_US_V2_CAPABILITIES.map((cap) => (
              <article key={cap.fit} className="about-us-v2__cap" data-cap>
                <h3 className="about-us-v2__cap-h">
                  <button type="button" className="about-us-v2__cap-line" data-fit={cap.fit}>
                    <span className="about-us-v2__cap-label">{cap.label}</span>
                    <span className="about-us-v2__cap-fit" aria-hidden="true" />
                  </button>
                </h3>
                <div className="about-us-v2__cap-detail">
                  <div className="about-us-v2__cap-text">
                    <p>{cap.text}</p>
                  </div>
                  <ul className="about-us-v2__cap-items" role="list">
                    {cap.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}