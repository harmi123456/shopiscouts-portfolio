import { Fragment, useMemo } from 'react'
import FooterAskLink from './FooterAskLink.jsx'
import { buildAiLinks } from './footerData.js'
import './Footer.css'

export default function Footer() {
  const aiLinks = useMemo(() => buildAiLinks(), [])

  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="site-footer__bar page-container">
        <div className="site-footer__lead">
          <p className="site-footer__tagline">
            Shopify development · conversion optimization · performance-focused builds.
          </p>
          <p className="site-footer__copy">© 2026 Jay Varmora. All rights reserved.</p>
        </div>
        <div className="site-footer__bar-ai">
          <p className="site-footer__ask-label">ASK AI ABOUT ME</p>
          <nav className="site-footer__ask-links" aria-label="Ask AI about Jay Varmora">
            {aiLinks.map((item, index) => (
              <Fragment key={item.id}>
                {index > 0 ? (
                  <span className="site-footer__ask-sep" aria-hidden="true">
                    ·
                  </span>
                ) : null}
                <FooterAskLink href={item.href} label={item.label} />
              </Fragment>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}