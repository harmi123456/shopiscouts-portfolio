import { useMemo } from 'react'
import { buildAiLinks } from './footerData.js'
import './Footer.css'

export default function Footer() {
  const aiLinks = useMemo(() => buildAiLinks(), [])

  return (
    <footer className="site-footer" aria-label="Footer">
      <div className="site-footer__bar">
        <p className="site-footer__copy">© 2026 Jay Varmora. All rights reserved.</p>
        <div className="site-footer__bar-ai">
          <p className="site-footer__ask-label">ASK AI ABOUT ME</p>
          <nav className="site-footer__ask-links" aria-label="Ask AI about Jay Varmora">
            {aiLinks.map((item, index) => (
              <span key={item.id} className="site-footer__ask-item">
                {index > 0 ? (
                  <span className="site-footer__ask-sep" aria-hidden="true">
                    ·
                  </span>
                ) : null}
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.label}
                </a>
              </span>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}