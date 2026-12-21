function splitLabel(text) {
  return [...text].map((ch, index) => (
    <span
      key={`${ch}-${index}`}
      className="site-footer__ask-link-char-wrap"
      style={{ '--char-i': index }}
    >
      <span className="site-footer__ask-link-char">{ch === ' ' ? '\u00a0' : ch}</span>
    </span>
  ))
}

export default function FooterAskLink({ label, href }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      <span className="site-footer__ask-link-mask">
        <span className="site-footer__ask-link-row site-footer__ask-link-row--base">
          {splitLabel(label)}
        </span>
        <span className="site-footer__ask-link-row site-footer__ask-link-row--hover" aria-hidden="true">
          {splitLabel(label)}
        </span>
      </span>
    </a>
  )
}