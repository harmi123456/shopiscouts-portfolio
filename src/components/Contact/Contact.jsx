import { useEffect, useRef, useState } from 'react'
import { mountBannerWave } from '../Banner/bannerWave.js'
import ContactDrawer from './ContactDrawer.jsx'
import { subscribeContactDrawerOpen } from './contactDrawerBus.js'
import ButtonArrow from '../ui/ButtonArrow.jsx'
import './Contact.css'

export default function Contact() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const rootRef = useRef(null)
  const waveRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const host = waveRef.current
    if (!root || !host) return undefined

    const wave = mountBannerWave(host)
    const io = new IntersectionObserver(
      ([entry]) => {
        wave.setActive(entry.isIntersecting)
      },
      { threshold: 0.05 },
    )
    io.observe(root)

    return () => {
      io.disconnect()
      wave.destroy()
    }
  }, [])

  useEffect(() => subscribeContactDrawerOpen(() => setDrawerOpen(true)), [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const rows = [...root.querySelectorAll('[data-contact-reveal]')]
    if (!rows.length) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.35 },
    )

    rows.forEach((row) => observer.observe(row))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="contact-section" id="contact" ref={rootRef} aria-labelledby="contact-heading">
      <div className="contact-section__bg f-kw-bg" aria-hidden>
        <div className="contact-section__grain f-kw-grain" ref={waveRef} data-paper-shader="" />
      </div>
      <div className="contact-section__fade" aria-hidden="true" />
      <h2 id="contact-heading" className="sr-only">
        Contact
      </h2>
      <div className="contact-section__screen">
        <div className="contact-section__center">
          <a
            className="contact-section__row contact-section__row--phone"
            href="tel:+919723047268"
            data-contact-reveal
          >
            <span className="contact-section__mask">
              <span className="contact-section__move">
                <span className="contact-section__text">
                  <span>+91 97230 47268</span>
                </span>
                <span className="contact-section__u" aria-hidden />
              </span>
            </span>
          </a>
          <a
            className="contact-section__row contact-section__row--email"
            href="mailto:jayvarmora16@gmail.com"
            data-contact-reveal
          >
            <span className="contact-section__mask">
              <span className="contact-section__move">
                <span className="contact-section__text">
                  <span>jayvarmora16@gmail.com</span>
                </span>
                <span className="contact-section__u" aria-hidden />
              </span>
            </span>
          </a>
          <div className="contact-section__actions" data-contact-reveal>
            <button
              type="button"
              className="contact-section__connect site-btn--motion"
              onClick={() => setDrawerOpen(true)}
            >
              <span>LET&apos;S CONNECT</span>
              <ButtonArrow />
            </button>
          </div>
        </div>
      </div>

      <ContactDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </section>
  )
}