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
      aria-label="Services"
      data-services
      ref={rootRef}
    >
      <svg className="services-section__path" aria-hidden>
        <path data-services-path />
      </svg>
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
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              {item.link ? (
                <a
                  className="services-section__more"
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    openContactDrawer()
                  }}
                >
                  Contact us <span aria-hidden>→</span>
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}