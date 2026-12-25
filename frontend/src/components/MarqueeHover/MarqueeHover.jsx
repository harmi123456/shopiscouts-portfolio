import { useEffect, useId, useRef } from 'react'
import {
  MARQUEE_HOVER_PHRASES,
  MARQUEE_HOVER_PHRASES_LINE_2,
  MARQUEE_HOVER_PHRASES_LINE_3,
  marqueeHoverLabel,
} from './marqueeHoverData.js'
import { initMarqueeHover } from './marqueeHoverMotion.js'
import './MarqueeHover.css'

function MarqueeLine({ direction, label, duration }) {
  const mod = direction === 'ltr' ? 'ltr' : 'rtl'

  return (
    <div className={`marquee-hover__line marquee-hover__line--${mod}`}>
      <div
        className={`marquee-hover__track marquee-hover__track--${mod}`}
        style={{ '--mh-line-duration': duration }}
        aria-hidden={false}
      >
        <span className="marquee-hover__chunk">{label}</span>
        <span className="marquee-hover__chunk" aria-hidden>
          {label}
        </span>
      </div>
    </div>
  )
}

export default function MarqueeHover() {
  const rootRef = useRef(null)
  const reactId = useId().replace(/:/g, '')
  const maskId = `mh-mask-${reactId}`
  const blurMaskId = `mh-blur-mask-${reactId}`
  const filterId = `mh-blob-blur-${reactId}`

  const lineOne = marqueeHoverLabel(MARQUEE_HOVER_PHRASES)
  const lineTwo = marqueeHoverLabel(MARQUEE_HOVER_PHRASES_LINE_2)
  const lineThree = marqueeHoverLabel(MARQUEE_HOVER_PHRASES_LINE_3)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    return initMarqueeHover(root)
  }, [])

  return (
    <section
      className="marquee-hover"
      id="marquee-hover"
      ref={rootRef}
      data-mh-mask-id={maskId}
      data-mh-blur-mask-id={blurMaskId}
      aria-label="Jay Varmora — skills marquee"
    >
      <div className="marquee-hover__stage">
        <svg className="marquee-hover__mask-svg" aria-hidden width="0" height="0">
          <defs>
            <filter
              id={filterId}
              x="-70%"
              y="-70%"
              width="240%"
              height="240%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation="18" />
            </filter>
            <mask
              id={maskId}
              data-mh-mask
              maskUnits="userSpaceOnUse"
              maskContentUnits="userSpaceOnUse"
            >
              <rect data-mh-mask-cover width="1" height="1" fill="black" />
              <path
                data-mh-blob-path
                fill="white"
                filter={`url(#${filterId})`}
                d=""
              />
            </mask>
            <mask
              id={blurMaskId}
              data-mh-blur-mask
              maskUnits="userSpaceOnUse"
              maskContentUnits="userSpaceOnUse"
            >
              <rect data-mh-blur-mask-cover width="1" height="1" fill="white" />
              <path
                data-mh-blur-cutout
                fill="black"
                filter={`url(#${filterId})`}
                d=""
              />
            </mask>
          </defs>
        </svg>

        <div className="marquee-hover__blur" aria-hidden>
          <MarqueeLine direction="rtl" label={lineOne} duration="var(--mh-duration)" />
          <MarqueeLine direction="ltr" label={lineTwo} duration="var(--mh-duration-l2)" />
          <MarqueeLine direction="rtl" label={lineThree} duration="var(--mh-duration-l3)" />
        </div>
        <div className="marquee-hover__sharp" aria-hidden>
          <MarqueeLine direction="rtl" label={lineOne} duration="var(--mh-duration)" />
          <MarqueeLine direction="ltr" label={lineTwo} duration="var(--mh-duration-l2)" />
          <MarqueeLine direction="rtl" label={lineThree} duration="var(--mh-duration-l3)" />
        </div>
      </div>
      <p className="sr-only">
        {MARQUEE_HOVER_PHRASES.join(', ')}. {MARQUEE_HOVER_PHRASES_LINE_2.join(', ')}.{' '}
        {MARQUEE_HOVER_PHRASES_LINE_3.join(', ')}.
      </p>
    </section>
  )
}