import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { LATEST_WORK_INTRO, LATEST_WORK_PROJECTS } from './latestWorkData.js'
import { initLatestWork } from './latestWorkMotion.js'
import './LatestWork.css'

export default function LatestWork() {
  const rootRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    return initLatestWork(root)
  }, [])

  return (
    <section
      className="latest-work"
      id="latest-work"
      ref={rootRef}
      aria-label="Selected work"
    >
      <div className="latest-work__head">
        <div className="page-container latest-work__head-inner" data-section-reveal>
          <h2 className="latest-work__heading">Selected Work</h2>
          <p className="latest-work__intro">{LATEST_WORK_INTRO}</p>
        </div>
      </div>
      <div className="latest-work__cap-float" aria-hidden="true" />
      <div className="latest-work__track" id="latest-work-track">
        {LATEST_WORK_PROJECTS.map(
          ({ slug, title, tag, kind, outcome, linkLabel, image, videoStem, href, caseStudySlug }) => {
            const caseStudyTo = caseStudySlug ? `/work/${caseStudySlug}` : null
            const cardLabel = `${title}: ${linkLabel}`
            const cardImage = (
              <img
                className="latest-work__img"
                src={image}
                alt=""
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
              />
            )

            return (
          <article
            key={slug}
            className="latest-work__proj latest-work__proj--gl"
            data-slug={slug}
            data-video={videoStem}
          >
            {caseStudyTo ? (
              <Link className="latest-work__card" to={caseStudyTo} aria-label={cardLabel}>
                {cardImage}
              </Link>
            ) : (
              <a
                className="latest-work__card"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={cardLabel}
              >
                {cardImage}
              </a>
            )}
            <div className="latest-work__cap">
              <p className="latest-work__tag">{tag}</p>
              <h3 className="latest-work__title">{title}</h3>
              <p className="latest-work__outcome">{outcome}</p>
              <p className="latest-work__kind">{kind}</p>
              <p className="latest-work__link-label">
                {linkLabel} <span aria-hidden>↗</span>
              </p>
            </div>
          </article>
            )
          },
        )}
      </div>
    </section>
  )
}