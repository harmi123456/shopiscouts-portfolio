import { useEffect, useRef } from 'react'
import { openContactDrawer } from '../Contact/contactDrawerBus.js'
import ButtonArrow from '../ui/ButtonArrow.jsx'
import { MOBIUS_HERO_CARDS } from './mobiusHeroData.js'
import { initMobiusHero } from './mobiusHeroMotion.js'
import './MobiusHero.css'

export default function MobiusHero() {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    return initMobiusHero(root)
  }, [])

  return (
    <div className="mobius-hero-root" ref={rootRef}>
      <section className="mobius-hero" id="home-hero" aria-label="Jay Varmora — Shopify Developer">
        <div className="mobius-hero__bg" aria-hidden="true" />

        <div className="mobius-hero__intro-wrap">
          <p className="mobius-hero__intro">
            <span className="mobius-hero__intro-mask">
              <span className="mobius-hero__intro-inner">
                <strong>Jay Varmora</strong>
                {' — Shopify developer building stores that load fast, convert better, and stay easy for your team to run.'}
              </span>
            </span>
          </p>
          <p className="mobius-hero__proof">
            <span className="mobius-hero__proof-mask">
              <span className="mobius-hero__proof-inner">
                Shopify · CRO · Performance
                <span className="mobius-hero__proof-ph"> — verified stats [TBD]</span>
              </span>
            </span>
          </p>
          <div className="mobius-hero__cta-wrap">
            <button
              type="button"
              className="mobius-hero__cta contact-section__connect site-btn--motion"
              onClick={() => openContactDrawer()}
            >
              <span>Start a project</span>
              <ButtonArrow />
            </button>
          </div>
        </div>

        <div className="mobius-hero__stack" aria-hidden="false">
          {MOBIUS_HERO_CARDS.map((card, index) => (
            <div
              key={card.id}
              className={`mobius-hero__card-slot${card.portrait ? ' mobius-hero__card-slot--portrait' : ''}`}
              data-intro-delay={card.introDelay}
              data-scroll-factor={card.scrollFactor}
              style={{
                zIndex: card.z,
                '--card-rot': `${card.rot}deg`,
                '--card-x': `${card.x}%`,
                '--card-y': `${card.y}%`,
                '--card-scale': card.scale,
              }}
            >
              <figure className="mobius-hero__card">
                {card.imageWebp ? (
                  <picture>
                    <source srcSet={card.imageWebp} type="image/webp" />
                    <img
                      src={card.image}
                      alt={card.alt}
                      width={card.width}
                      height={card.height}
                      sizes="(max-width: 749px) 50vw, 28vw"
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                    />
                  </picture>
                ) : (
                  <img
                    src={card.image}
                    alt={card.alt}
                    width={card.width}
                    height={card.height}
                    sizes="(max-width: 749px) 50vw, 28vw"
                    loading={index === MOBIUS_HERO_CARDS.length - 1 ? 'eager' : 'lazy'}
                    fetchPriority={index === MOBIUS_HERO_CARDS.length - 1 ? 'high' : undefined}
                    decoding="async"
                  />
                )}
              </figure>
            </div>
          ))}
        </div>

        <div className="mobius-hero__word" aria-hidden="true">
          <p className="mobius-hero__word-mask">
            <span className="mobius-hero__word-inner">
              JAY VARMORA
            </span>
          </p>
        </div>

        <div className="mobius-hero__bottom">
          <p className="mobius-hero__copy">
            <span className="mobius-hero__copy-mask">
              <span className="mobius-hero__copy-inner">© 2026</span>
            </span>
          </p>
          <p className="mobius-hero__meta">
            <span className="mobius-hero__meta-mask">
              <span className="mobius-hero__meta-inner">
                RAJKOT, IN <span data-mobius-clock>00:00 AM</span>
              </span>
            </span>
          </p>
        </div>

        <h1 className="sr-only">Jay Varmora — Shopify Developer</h1>
      </section>
    </div>
  )
}