import { useRef } from 'react'
import { useHeroDots, useHeroMotion } from './Hero.js'
import './Hero.css'

export default function Hero() {
  const heroRef = useRef(null)
  const canvasRef = useRef(null)
  const photoRef = useRef(null)

  useHeroDots(canvasRef, heroRef)
  useHeroMotion(heroRef, photoRef)

  return (
    <section className="hero" ref={heroRef}>
      <img
        ref={photoRef}
        className="hero-photo"
        src="/assets/img/hero-portrait.jpg"
        srcSet="/assets/img/hero-portrait.jpg 1024w"
        sizes="(max-width: 760px) 700px, 150vh"
        width={2400}
        height={1600}
        alt="Jay Varmora, black and white portrait"
        fetchPriority="high"
      />
      <canvas ref={canvasRef} className="hero-dots" aria-hidden="true" />
      <h1 className="sr-only">Jay Varmora — A designer who builds what he designs</h1>
      <div className="hero-meta">
        <p className="hero-lead hero-lead__rv rv">
          A designer who <em>builds</em>
          <br />
          what he designs
        </p>
        <p className="hero-copy hero-copy__rv rv">
          Product designer and builder. Twenty years of craft, and I ship what I design in real code.
        </p>
        <p className="hero-copy hero-copy__rv rv">
          Based in Fairfield County, CT. Awwwards jury member since 2013.
        </p>
        <div className="scroll scroll__rv rv">
          <i aria-hidden="true" />
          Scroll
        </div>
      </div>
    </section>
  )
}