const OPEN_EVENT = 'portfolio:contact-drawer-open'

export function openContactDrawer() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(OPEN_EVENT))
}

export function subscribeContactDrawerOpen(handler) {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener(OPEN_EVENT, handler)
  return () => window.removeEventListener(OPEN_EVENT, handler)
}