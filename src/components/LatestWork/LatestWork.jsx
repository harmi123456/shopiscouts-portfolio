import { useEffect, useRef } from 'react'
import { LATEST_WORK_PROJECTS } from './latestWorkData.js'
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
        <h2 className="latest-work__heading">Latest Work</h2>
      </div>
      <div className="latest-work__cap-float" aria-hidden="true" />
      <div className="latest-work__track" id="latest-work-track">
        {LATEST_WORK_PROJECTS.map(({ slug, title, kind, image, videoStem, href }) => (
          <article
            key={slug}
            className="latest-work__proj latest-work__proj--gl"
            data-slug={slug}
            data-video={videoStem}
          >
            <a
              className="latest-work__card"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${title}: open project`}
            >
              <img
                className="latest-work__img"
                src={image}
                alt=""
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
              />
            </a>
            <div className="latest-work__cap">
              <h3 className="latest-work__title">{title}</h3>
              <p className="latest-work__kind">{kind}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}