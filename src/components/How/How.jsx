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
      className="how-section"
      id="how"
      aria-label="Services"
      data-how
      ref={rootRef}
    >
      <svg className="how-section__path" aria-hidden>
        <path data-how-path />
      </svg>
      <ol className="how-section__cards" data-how-cards>
        {HOW_SERVICES.map((item) => (
          <li
            key={item.id}
            className="how-section__card"
            style={{
              '--bg': item.bg,
              '--fg': item.fg,
              '--i': item.index,
            }}
            data-how-card
          >
            <span className="how-section__num">{item.id}</span>
            {item.sticker ? <HowCardSticker kind={item.sticker} /> : null}
            <div className="how-section__body">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              {item.link ? (
                <a
                  className="how-section__more"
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