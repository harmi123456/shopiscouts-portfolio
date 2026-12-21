import { useId } from 'react'

function HoloPill({ dark, label, width, height, viewBox, shapeId, children, textY, textX }) {
  const uid = useId().replace(/:/g, '')
  const foilId = `holo-${uid}-foil`
  const shineId = `holo-${uid}-shine`
  const shape = `holo-${uid}-shape`
  const cx = textX ?? (viewBox.split(' ').map(Number)[2] / 2 || 50)

  return (
    <span className={`services-holo${dark ? ' services-holo--dark' : ''}`} data-holo style={{ width, height }}>
      <svg viewBox={viewBox} width={width} height={height} aria-hidden>
        <defs>
          <linearGradient
            id={foilId}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="72"
            y2="38"
            spreadMethod="reflect"
            data-foil
          >
            <stop offset="0" stopColor="#ed4a1c" />
            <stop offset="0.17" stopColor="#ff6a3d" />
            <stop offset="0.33" stopColor="#ff8f5e" />
            <stop offset="0.5" stopColor="#ff4f7a" />
            <stop offset="0.67" stopColor="#ed4a1c" />
            <stop offset="0.83" stopColor="#ff7a3d" />
            <stop offset="1" stopColor="#ed4a1c" />
          </linearGradient>
          <radialGradient
            id={shineId}
            gradientUnits="userSpaceOnUse"
            cx={cx}
            cy="32"
            r="96"
            data-shine
          >
            <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <g id={shape}>{children}</g>
        </defs>
        <use href={`#${shape}`} className="services-holo__border" />
        <use href={`#${shape}`} style={{ fill: `url(#${foilId})` }} />
        <use href={`#${shape}`} className="services-holo__shine" style={{ fill: `url(#${shineId})` }} />
        <g>
          <text className="services-holo__ink-t services-holo__pill-t" x={cx} y={textY ?? 40} textAnchor="middle">
            {label}
          </text>
        </g>
      </svg>
    </span>
  )
}

export function HowCardSticker({ kind }) {
  if (kind === 'custom-quote') {
    return (
      <div
        className="services-sticker services-sticker--md card-sticker md"
        style={{ right: '-22px', top: '-18px', '--rot': '8deg', animationDelay: '0.2s' }}
        aria-hidden
        data-sticker
      >
        <div className="peel-box" data-peel>
          <div className="peel-top">
            <div className="art" data-art>
              <HoloPill
                dark
                label="Custom quote"
                width={147}
                height={44}
                viewBox="0 0 214.4 64"
                textX={107.2}
              >
                <rect x="6" y="6" width="202.4" height="52" rx="26" />
              </HoloPill>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (kind === 'spark') {
    return (
      <div
        className="services-sticker services-sticker--sm card-sticker sm"
        style={{ left: '-26px', bottom: '34%', '--rot': '-14deg', animationDelay: '0.4s' }}
        aria-hidden
        data-sticker
      >
        <div className="peel-box" data-peel>
          <div className="peel-top">
            <div className="art" data-art>
              <span className="services-holo" data-holo style={{ width: 76, height: 76 }}>
                <svg viewBox="0 0 120 120" width={76} height={76} aria-hidden>
                  <defs>
                    <linearGradient
                      id="services-spark-foil"
                      gradientUnits="userSpaceOnUse"
                      x1="0"
                      y1="0"
                      x2="72"
                      y2="72"
                      spreadMethod="reflect"
                      data-foil
                    >
                      <stop offset="0" stopColor="#c6f432" />
                      <stop offset="0.17" stopColor="#e8ff8a" />
                      <stop offset="0.33" stopColor="#7ff0b0" />
                      <stop offset="0.5" stopColor="#c6f432" />
                      <stop offset="0.67" stopColor="#f5ffb8" />
                      <stop offset="0.83" stopColor="#a8f05a" />
                      <stop offset="1" stopColor="#c6f432" />
                    </linearGradient>
                    <radialGradient
                      id="services-spark-shine"
                      gradientUnits="userSpaceOnUse"
                      cx="60"
                      cy="60"
                      r="54"
                      data-shine
                    >
                      <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
                      <stop offset="1" stopColor="#fff" stopOpacity="0" />
                    </radialGradient>
                    <g id="services-spark-shape">
                      <path d="M60 4c4 30 26 52 56 56-30 4-52 26-56 56-4-30-26-52-56-56 30-4 52-26 56-56z" />
                    </g>
                  </defs>
                  <use href="#services-spark-shape" className="services-holo__border" />
                  <use href="#services-spark-shape" style={{ fill: 'url(#services-spark-foil)' }} />
                  <use
                    href="#services-spark-shape"
                    className="services-holo__shine"
                    style={{ fill: 'url(#services-spark-shine)' }}
                  />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (kind === 'from-price') {
    return (
      <div
        className="services-sticker services-sticker--lg card-sticker lg"
        style={{ left: '40px', top: '-26px', '--rot': '-9deg', animationDelay: '0.5s' }}
        aria-hidden
        data-sticker
      >
        <div className="peel-box" data-peel>
          <div className="peel-top">
            <div className="art" data-art>
              <HoloPill
                dark
                label="From $1k"
                width={162}
                height={64}
                viewBox="0 0 161.6 64"
                textX={80.8}
              >
                <rect x="6" y="6" width="149.6" height="52" rx="26" />
              </HoloPill>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}