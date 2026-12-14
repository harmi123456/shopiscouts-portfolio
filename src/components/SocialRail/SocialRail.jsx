import '@fortawesome/fontawesome-free/css/all.min.css'
import { useEffect, useId, useRef, useState } from 'react'
import {
  CUSTOMIZE_MAILTO,
  JAY_EMAIL,
  SOCIAL_DOCK_TITLE,
  SOCIAL_LINKS,
} from './socialData.js'
import { openContactDrawer } from '../Contact/contactDrawerBus.js'
import ButtonArrow from '../ui/ButtonArrow.jsx'
import './SocialRail.css'

export default function SocialRail() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const rootRef = useRef(null)
  const panelId = useId()
  const copyTimerRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDocPointer = (event) => {
      if (rootRef.current?.contains(event.target)) return
      setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDocPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDocPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  useEffect(() => {
    const footer = document.querySelector('.site-footer')
    const scroller = document.querySelector('#smooth-wrapper')
    const root = rootRef.current
    const handle = root?.querySelector('.social-dock__handle')
    if (!footer || !root || !handle) return undefined

    const liftSteps = Array.from({ length: 21 }, (_, index) => index / 20)

    const updateFooterOffset = () => {
      const footerTop = footer.getBoundingClientRect().top
      const viewportH = window.innerHeight
      const dockInset = 12
      const gap = 8
      const lift = Math.max(0, viewportH - footerTop - dockInset + gap)
      const liftPx = `${lift}px`
      root.style.setProperty('--social-dock-footer-lift', liftPx)
      handle.style.setProperty('--social-dock-footer-lift', liftPx)
    }

    updateFooterOffset()

    const io = new IntersectionObserver(() => updateFooterOffset(), {
      root: null,
      threshold: liftSteps,
    })
    io.observe(footer)

    const ro = new ResizeObserver(updateFooterOffset)
    ro.observe(footer)
    scroller?.addEventListener('scroll', updateFooterOffset, { passive: true })
    window.addEventListener('resize', updateFooterOffset, { passive: true })

    return () => {
      io.disconnect()
      ro.disconnect()
      scroller?.removeEventListener('scroll', updateFooterOffset)
      window.removeEventListener('resize', updateFooterOffset)
      root.style.removeProperty('--social-dock-footer-lift')
      handle.style.removeProperty('--social-dock-footer-lift')
    }
  }, [])

  const openFormFromBadge = () => {
    setOpen(false)
    openContactDrawer()
  }

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(JAY_EMAIL)
      setCopied(true)
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="social-dock" ref={rootRef}>
      <div className={`social-dock__trigger${open ? ' is-open' : ''}`}>
        <button
          type="button"
          className="social-dock__handle site-btn--motion site-btn--motion--dock-handle"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? 'Close social dock' : 'Open social dock'}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="social-dock__handle-icon" aria-hidden="true">
            <i className={open ? 'fa-solid fa-xmark' : 'fa-solid fa-plus'} />
          </span>
          <span className="social-dock__handle-text">
            {open ? 'Close' : SOCIAL_DOCK_TITLE}
          </span>
        </button>
        <div
          className="social-dock__panel"
          id={panelId}
          role="region"
          aria-label="Social media links"
          aria-hidden={!open}
        >
          <div className="social-dock__panel-head">
            <button
              type="button"
              className="social-dock__badge site-btn--motion site-btn--motion--compact"
              onClick={openFormFromBadge}
            >
              {SOCIAL_DOCK_TITLE}
            </button>
          </div>
          <ul className="social-dock__links">
            {SOCIAL_LINKS.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                >
                  <i className={item.icon} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <a className="social-dock__customize site-btn--motion site-btn--motion--full" href={CUSTOMIZE_MAILTO}>
            <span>Customize Service</span>
            <ButtonArrow />
          </a>
          <button type="button" className="social-dock__copy" onClick={copyEmail}>
            <i
              className={copied ? 'fa-solid fa-check' : 'fa-regular fa-copy'}
              aria-hidden="true"
            />
            <span>{copied ? 'Email Copied!' : 'Copy Email'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}