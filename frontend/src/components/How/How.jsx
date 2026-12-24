import { useEffect, useRef } from 'react'
import { openContactDrawer } from '../Contact/contactDrawerBus.js'
import { HOW_SERVICES } from './howData.js'
import { initHow } from './howMotion.js'
import { HowCardSticker } from './HowSticker.jsx'
import './How.css'

export default function How() {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    return initHow(root)
  }, [])

  return (
    <section
      className="services-section"
      id="services"
      aria-labelledby="services-heading"
      data-services
      ref={rootRef}
    >
      <div className="page-container">
      <header className="services-section__head" data-section-reveal>
        <p className="services-section__eyebrow">Services</p>
        <h2 id="services-heading" className="services-section__title">
          Shopify builds that{' '}
          <span className="services-section__title-accent">convert</span>
        </h2>
        <p className="services-section__lede">
          Hireable engagements — custom themes, redesigns, CRO sprints, and retainers. Each card
          below is a service you can scope with a fixed quote or ongoing plan.
        </p>
      </header>
      </div>
      <div className="services-section__stage-outer" data-services-path-host>
        <svg className="services-section__path" aria-hidden>
          <path data-services-path />
        </svg>
        <div className="services-section__stage page-container" data-services-stage>
          <ol className="services-section__cards" data-services-cards>
        {HOW_SERVICES.map((item) => (
          <li
            key={item.id}
            className="services-section__card"
            style={{
              '--bg': item.bg,
              '--fg': item.fg,
              '--i': item.index,
            }}
            data-services-card
          >
            <span className="services-section__num">{item.id}</span>
            {item.sticker ? <HowCardSticker kind={item.sticker} /> : null}
            <div className="services-section__body">
              <p className="services-section__outcome">{item.outcome}</p>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              {item.link ? (
                <button
                  type="button"
                  className="services-section__more"
                  onClick={() => openContactDrawer()}
                >
                  Get a custom quote <span aria-hidden>→</span>
                </button>
              ) : null}
            </div>
          </li>
        ))}
          </ol>
        </div>
      </div>
    </section>
  )
}