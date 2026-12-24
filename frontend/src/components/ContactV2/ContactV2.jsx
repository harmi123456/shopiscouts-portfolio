import { useEffect, useRef, useState } from 'react'
import ContactDrawer from '../Contact/ContactDrawer.jsx'
import { subscribeContactDrawerOpen } from '../Contact/contactDrawerBus.js'
import ButtonArrow from '../ui/ButtonArrow.jsx'
import { mountContactV2Waves } from './contactV2Waves.js'
import './ContactV2.css'

export default function ContactV2() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const rootRef = useRef(null)
  const wavesHostRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const host = wavesHostRef.current
    const canvas = canvasRef.current
    if (!root || !host || !canvas) return undefined

    const waves = mountContactV2Waves(canvas, host)
    const io = new IntersectionObserver(
      ([entry]) => {
        waves.setActive(entry.isIntersecting)
      },
      { threshold: 0.05 },
    )
    io.observe(root)

    return () => {
      io.disconnect()
      waves.destroy()
    }
  }, [])

  useEffect(() => subscribeContactDrawerOpen(() => setDrawerOpen(true)), [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const rows = [...root.querySelectorAll('[data-contact-v2-reveal]')]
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
    <section className="contact-v2" id="contact-v2" ref={rootRef} aria-labelledby="contact-v2-heading">
      <div className="contact-v2__bg contact-v2__waves-on" ref={wavesHostRef} aria-hidden>
        <canvas className="contact-v2__waves" ref={canvasRef} aria-hidden="true" />
        <i className="contact-v2__orb" />
      </div>
      <h2 id="contact-v2-heading" className="sr-only">
        Contact
      </h2>
      <div className="contact-v2__screen">
        <div className="contact-v2__center page-container">
          <a
            className="contact-v2__row contact-v2__row--phone"
            href="tel:+919723047268"
            data-contact-v2-reveal
          >
            <span className="contact-v2__mask">
              <span className="contact-v2__move">
                <span className="contact-v2__text">
                  <span>+91 97230 47268</span>
                </span>
                <span className="contact-v2__u" aria-hidden />
              </span>
            </span>
          </a>
          <a
            className="contact-v2__row contact-v2__row--email"
            href="mailto:jayvarmora16@gmail.com"
            data-contact-v2-reveal
          >
            <span className="contact-v2__mask">
              <span className="contact-v2__move">
                <span className="contact-v2__text">
                  <span>jayvarmora16@gmail.com</span>
                </span>
                <span className="contact-v2__u" aria-hidden />
              </span>
            </span>
          </a>
          <p className="contact-v2__availability" data-contact-v2-reveal>
            Remote (Rajkot, IN) · Typically replies within 1 business day
          </p>
          <div className="contact-v2__actions" data-contact-v2-reveal>
            <button
              type="button"
              className="contact-v2__connect site-btn--motion"
              onClick={() => setDrawerOpen(true)}
            >
              <span>Start a project inquiry</span>
              <ButtonArrow />
            </button>
          </div>
        </div>
      </div>

      <ContactDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </section>
  )
}