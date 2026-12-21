export function wrapAboutLedeWords(ledeIn) {
  if (!ledeIn) return []

  const words = []

  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? ''
      const parent = node.parentNode
      if (!parent || !text) return
      const parts = text.split(/(\s+)/)
      const frag = document.createDocumentFragment()
      for (const part of parts) {
        if (!part) continue
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part))
          continue
        }
        const span = document.createElement('span')
        span.className = 'about__lede-word'
        span.textContent = part
        frag.appendChild(span)
        words.push(span)
      }
      parent.replaceChild(frag, node)
      return
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return
    if (node.classList.contains('about__face')) return
    ;[...node.childNodes].forEach(walk)
  }

  ;[...ledeIn.childNodes].forEach(walk)
  return words
}