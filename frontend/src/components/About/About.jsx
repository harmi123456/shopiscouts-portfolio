import { useEffect, useRef } from 'react'
import { openContactDrawer } from '../Contact/contactDrawerBus.js'
import ButtonArrow from '../ui/ButtonArrow.jsx'
import { initAbout } from './aboutMotion.js'
import './About.css'

export default function About() {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    return initAbout(root)
  }, [])

  return (
    <section className="about" id="about" ref={rootRef} aria-labelledby="about-heading">
      <div className="about__grid">
        <h2 id="about-heading" className="sr-only">
          About me
        </h2>
        <p className="about__lede">
          <span className="about__lede-in">
            I&apos;m <span className="about__name">Jay Varmora</span>
            <span className="about__face" role="img" aria-label="Jay Varmora">
              <img
                className="about__face-img"
                src="/assets/about/head.png"
                // src="/assets/about/logo.png"
                alt=""
                width={120}
                height={120}
                loading="lazy"
                decoding="async"
              />
            </span>
            <span className="about__dash"> — </span>
            a freelance Full-Stack Developer and Web Designer from Rajkot, Gujarat, India.
          </span>
        </p>
        <div className="about__body">
          <p className="about__para">
            I specialize in Shopify and WordPress theme development, website design and custom web
            solutions. With over 6 years of experience, I combine development skills with creative
            design to build functional, user-friendly digital experiences for clients around the
            world.
          </p>
          <p className="about__para">
            Based in Rajkot, Gujarat, India, I bring 6+ years of experience and work comfortably in
            English, Hindi, and Gujarati. My specializations include Shopify theme development,
            WordPress theme development, and web design.
          </p>
        </div>
        <div className="about__more">
          <button
            type="button"
            className="contact-section__connect site-btn--motion"
            onClick={() => openContactDrawer()}
          >
            <span>LET&apos;S CONNECT</span>
            <ButtonArrow />
          </button>
        </div>
      </div>
    </section>
  )
}