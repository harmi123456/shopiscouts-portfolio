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

          <header className="case-study__hero">
            <p className="case-study__eyebrow section-eyebrow">{study.category}</p>
            <h1 className="case-study__title">{study.title}</h1>
            <p className="case-study__meta">
              <span className="case-study__tag">{study.tag}</span>
              <span className="case-study__kind">{study.kind}</span>
            </p>
            <p className="case-study__sample">{study.sampleNote}</p>
          </header>

          <div className="case-study__media">
            <img
              src={study.heroImage}
              alt=""
              width={1280}
              height={720}
              loading="eager"
              decoding="async"
            />
          </div>

          <div className="case-study__body">
            <section className="case-study__block">
              <h2 className="case-study__h2">Overview</h2>
              <p className="case-study__p">{study.overview}</p>
            </section>

            <section className="case-study__block">
              <h2 className="case-study__h2">Challenge</h2>
              <ul className="case-study__list">
                {study.challenge.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="case-study__block">
              <h2 className="case-study__h2">Approach</h2>
              <ul className="case-study__list">
                {study.approach.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="case-study__block">
              <h2 className="case-study__h2">Deliverables</h2>
              <ul className="case-study__list">
                {study.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          <div className="case-study__cta">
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
      </article>
      <Footer />
      <ContactDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </main>
  )
}