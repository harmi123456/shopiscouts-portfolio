import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import ContactDrawer from '../components/Contact/ContactDrawer.jsx'
import Footer from '../components/Footer/Footer.jsx'
import ButtonArrow from '../components/ui/ButtonArrow.jsx'
import { openContactDrawer, subscribeContactDrawerOpen } from '../components/Contact/contactDrawerBus.js'
import { getCaseStudy } from '../caseStudies/caseStudyData.js'
import '../styles/sectionSystem.css'
import './CaseStudyPage.css'

const HOME_META = {
  title: 'Jay Varmora — Shopify Developer · CRO & Performance',
  description:
    'Jay Varmora is a Shopify developer focused on high-performing stores, conversion optimization, theme development, and performance — for brands that want faster, easier-to-manage eCommerce.',
}

const DETAIL_SECTIONS = [
  { key: 'challenge', num: '01', title: 'Challenge' },
  { key: 'approach', num: '02', title: 'Approach' },
  { key: 'deliverables', num: '03', title: 'Deliverables' },
]

function setPageMeta({ title, description }) {
  document.title = title
  const meta = document.querySelector('meta[name="description"]')
  if (meta && description) meta.setAttribute('content', description)
}

export default function CaseStudyPage() {
  const { slug } = useParams()
  const study = getCaseStudy(slug)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => subscribeContactDrawerOpen(() => setDrawerOpen(true)), [])

  useEffect(() => {
    if (!study) return undefined
    setPageMeta({ title: study.seoTitle, description: study.seoDescription })
    return () => setPageMeta(HOME_META)
  }, [study])

  if (!study) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="page-shell case-study" id="top">
      <article className="case-study__article">
        <div className="page-container case-study__inner">
          <Link className="case-study__back" to="/#latest-work">
            ← Selected work
          </Link>

          <header className="case-study__masthead" data-section-reveal>
            <div className="case-study__masthead-main">
              <p className="case-study__eyebrow section-eyebrow">{study.category}</p>
              <h1 className="case-study__title">{study.title}</h1>
              <p className="case-study__kind">{study.kind}</p>
            </div>
            <div className="case-study__masthead-aside">
              <p className="case-study__aside-label">Focus</p>
              <p className="case-study__tag-pill">{study.tag}</p>
            </div>
          </header>

          <aside className="case-study__notice" data-section-reveal aria-label="Case study disclaimer">
            <p className="case-study__notice-kicker">Sample case study</p>
            <p className="case-study__sample">{study.sampleNote}</p>
          </aside>

          <figure className="case-study__media" data-section-reveal>
            <img
              src={study.heroImage}
              alt=""
              width={1280}
              height={720}
              loading="eager"
              decoding="async"
            />
          </figure>

          <div className="case-study__content">
            <section className="case-study__overview" data-section-reveal>
              <p className="case-study__panel-num" aria-hidden>
                00
              </p>
              <h2 className="case-study__h2">Overview</h2>
              <p className="case-study__p">{study.overview}</p>
            </section>

            <div className="case-study__grid">
              {DETAIL_SECTIONS.map(({ key, num, title }) => (
                <section
                  key={key}
                  className="case-study__panel"
                  data-section-reveal
                  aria-labelledby={`case-study-${key}-title`}
                >
                  <p className="case-study__panel-num" aria-hidden>
                    {num}
                  </p>
                  <h2 className="case-study__h2" id={`case-study-${key}-title`}>
                    {title}
                  </h2>
                  <ul className="case-study__list">
                    {study[key].map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>

          <div className="case-study__cta-bar" data-section-reveal>
            <p className="case-study__cta-lede">
              Building something similar? Share your store goals and timeline.
            </p>
            <div className="case-study__cta-actions">
              <Link className="case-study__cta-link" to="/#latest-work">
                More selected work
              </Link>
              <button
                type="button"
                className="case-study__connect site-btn--motion"
                onClick={() => openContactDrawer()}
              >
                <span>Start a project</span>
                <ButtonArrow />
              </button>
            </div>
          </div>
        </div>
      </article>
      <Footer />
      <ContactDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </main>
  )
}