import { useEffect, useRef } from 'react'
import { FEEDBACK_ITEMS } from './feedbackData.js'
import '@fortawesome/fontawesome-free/css/all.min.css'
import { FeedbackStars, MarqueeMark } from './FeedbackIcons.jsx'
import { initFeedback } from './feedbackMotion.js'
import './Feedback.css'

function MarqueeStrip() {
  const units = Array.from({ length: 3 }, (_, i) => i)
  return (
    <div className="marquee-wrap">
      {units.map((i) => (
        <div key={i} className="marquee-unit">
          <h1 className="marquee-text">TESTIMONIAL</h1>
          <MarqueeMark className="marquee-icon" />
        </div>
      ))}
    </div>
  )
}

function FeedbackCard({ item }) {
  return (
    <div className={`feedback-card _${item.id}`}>
      <div className="feedback-review front">
        <FeedbackStars className="feedback-star" />
        <div className="feedback-text">{item.quote}</div>
        <div className="feedback-auth">
          <img loading="lazy" src={item.photo} alt={item.name} className="feedback-icon" />
          <div className="feedback-info">
            <div className="feedback-name">{item.name}</div>
            <div className="feedback-desig">{item.role}</div>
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
    <section className="feedback-section" ref={rootRef} aria-labelledby="feedback-heading">
      <h2 id="feedback-heading" className="sr-only">
        Testimonials
      </h2>
      <div className="feedback-block">
        <div className="feedback-sticky">
          <div className="feedback-layout">
            <div className="feedback-loop">
              <MarqueeStrip />
              <MarqueeStrip />
            </div>
            <div className="feedback-wrap">
              <div className="feedback-wrapp">
                {FEEDBACK_ITEMS.map((item) => (
                  <FeedbackCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}