import { useRef } from 'react'
import { useStickyTitleSection } from './StickyTitleWrapper.js'
import './StickyTitleWrapper.css'

const HEADINGS = [
  {
    id: 'one',
    lines: ['Why do you need a website that actually works?'],
    className: 'sticky-title-el',
  },
  {
    id: 'two',
    lines: [
      'Search is where most people meet you first.',
      'No results, no second chance.',
    ],
    className: 'sticky-title-el is--stacked light eng',
  },
  {
    id: 'three',
    lines: ["Your website isn't just a showcase.", 'It works for you, 24/7.'],
    className: 'sticky-title-el is--stacked _3',
  },
]

function StickyTitleHeading({ lines, className, headingRef }) {
  const ariaLabel = lines.join(' ')
  return (
    <h2 ref={headingRef} className={className} aria-label={ariaLabel}>
      {lines.map((line, li) => (
        <span className="sticky-title-line" key={li}>
          {[...line].map((ch, ci) => (
            <span className="sticky-title-char" aria-hidden="true" key={ci}>
              {ch === ' ' ? '\u00a0' : ch}
            </span>
          ))}
          {li < lines.length - 1 ? <br aria-hidden="true" /> : null}
        </span>
      ))}
    </h2>
  )
}

export default function StickyTitleWrapper() {
  const wrapRef = useRef(null)
  const containerRef = useRef(null)
  const canvasRef = useRef(null)
  const headingRefs = [useRef(null), useRef(null), useRef(null)]

  useStickyTitleSection(wrapRef, containerRef, canvasRef, headingRefs)

  return (
    <section
      ref={wrapRef}
      className="sticky-title-wrapper"
      data-theme-section="dark"
      data-sticky-title="wrap"
    >
      <canvas ref={canvasRef} className="sticky-title-dots" aria-hidden="true" />
      <div className="sticky-title-container" ref={containerRef}>
        <div className="sticky-title-inner">
          {HEADINGS.map((heading, i) => (
            <StickyTitleHeading
              key={heading.id}
              lines={heading.lines}
              className={heading.className}
              headingRef={headingRefs[i]}
            />
          ))}
        </div>
      </div>
    </section>
  )
}