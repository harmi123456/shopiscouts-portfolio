import { useEffect, useRef } from 'react'
import { FEEDBACK_FEATURED_ID, FEEDBACK_ITEMS } from './feedbackData.js'
import { FeedbackStars, MarqueeMark } from './FeedbackIcons.jsx'
import { initFeedback } from './feedbackMotion.js'
import './Feedback.css'

function MarqueeStrip() {
  const units = Array.from({ length: 3 }, (_, i) => i)
  return (
    <div className="marquee-wrap">
      {units.map((i) => (
        <div key={i} className="marquee-unit">
          <h2 className="marquee-text" aria-hidden="true">
            TESTIMONIAL
          </h2>
          <MarqueeMark className="marquee-icon" />
        </div>
      ))}
    </div>
  )
}

function FeedbackCard({ item, featured }) {
  return (
    <div className={`feedback-card _${item.id}${featured ? ' feedback-card--featured' : ''}`}>
      <div className="feedback-review front">
        {featured ? <p className="feedback-card__eyebrow">Sample presentation</p> : null}
        <FeedbackStars className="feedback-star" />
        <div className="feedback-text">{item.quote}</div>
        <div className="feedback-auth">
          {item.photo ? (
            <img loading="lazy" src={item.photo} alt="" className="feedback-icon" />
          ) : (
            <span className="feedback-icon feedback-icon--sample" aria-hidden="true">
              ···
            </span>
          )}
          <div className="feedback-info">
            <div className="feedback-name">{item.name}</div>
            <div className="feedback-desig">{item.role}</div>
            {item.industry ? <div className="feedback-industry">{item.industry}</div> : null}
          </div>
        </div>
      </div>
      <div className="feedback-review back" />
    </div>
  )
}

export default function Feedback() {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    return initFeedback(root)
  }, [])

  return (
    <section className="feedback-section" id="testimonials" ref={rootRef} aria-labelledby="feedback-heading">
      <h2 id="feedback-heading" className="sr-only">
        Testimonials
      </h2>
      <div className="feedback-block">
        <div className="feedback-sticky">
          <div className="feedback-layout">
            <div className="feedback-loop" aria-hidden="true">
              <MarqueeStrip />
              <MarqueeStrip />
            </div>
            <div className="feedback-wrap">
              <div className="feedback-wrapp">
                {FEEDBACK_ITEMS.map((item) => (
                  <FeedbackCard
                    key={item.id}
                    item={item}
                    featured={item.id === FEEDBACK_FEATURED_ID}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}