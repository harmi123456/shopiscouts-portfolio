import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import ThemeToggle from './ThemeToggle'
import './Header.css'

const DESKTOP_LINKS = [
  { sectionId: 'latest-work', label: 'Latest Work' },
  { sectionId: 'about', label: 'About' },
  { sectionId: 'how', label: 'Services' },
  { sectionId: 'contact', label: 'Contact' },
]

const MOBILE_LINKS = [
  { sectionId: 'latest-work', num: '01', label: 'Latest Work' },
  { sectionId: 'about', num: '02', label: 'About' },
  { sectionId: 'how', num: '03', label: 'Services' },
  { sectionId: 'contact', num: '04', label: 'Contact' },
]

const MENU_MS = 800

export default function Header() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const menuId = useId().replace(/:/g, '')
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuVisible, setMenuVisible] = useState(false)
  const closeTimer = useRef(null)

  const openMenu = useCallback(() => {
    window.clearTimeout(closeTimer.current)
    setMenuVisible(true)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setMenuOpen(true))
    })
  }, [])

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    closeTimer.current = window.setTimeout(() => {
      setMenuVisible(false)
    }, MENU_MS)
  }, [])

  const goTo = useCallback(
    (to, { closeMenuAfter = false } = {}) =>
      (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return
        }
        event.preventDefault()
        navigate(to)
        if (closeMenuAfter) closeMenu()
      },
    [navigate, closeMenu],
  )

  const goToSection = useCallback(
    (sectionId, { closeMenuAfter = false } = {}) =>
      (event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return
        }
        event.preventDefault()

        const scrollToTarget = () => {
          const target = document.getElementById(sectionId)
          if (!target) return false
          const smoother = ScrollSmoother.get()
          if (smoother) {
            smoother.scrollTo(target, true, 'top top')
          } else {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
          return true
        }

        if (pathname !== '/') {
          navigate('/', { replace: true })
        }
        window.history.replaceState(null, '', `/#${sectionId}`)

        if (!scrollToTarget()) {
          requestAnimationFrame(() => {
            if (!scrollToTarget()) {
              window.setTimeout(scrollToTarget, 120)
            }
          })
        }

        if (closeMenuAfter) closeMenu()
      },
    [navigate, pathname, closeMenu],
  )

  const toggleMenu = useCallback(() => {
    if (menuVisible) closeMenu()
    else openMenu()
  }, [menuVisible, closeMenu, openMenu])

  useEffect(() => {
    document.documentElement.classList.toggle('mn-open', menuOpen && menuVisible)
    return () => document.documentElement.classList.remove('mn-open')
  }, [menuOpen, menuVisible])

  useEffect(() => {
    if (!menuVisible || !menuOpen) return undefined

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, menuVisible, closeMenu])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  return (
    <>
      <header className="nav">
        <div className="me">
          <a className="me__part" href="/" onClick={goTo('/')}>
            Jay Varmora
          </a>
        </div>
        <div className="nav-end">
          <ul>
            {DESKTOP_LINKS.map(({ sectionId, label }) => (
              <li key={sectionId}>
                <a href={`/#${sectionId}`} data-t={label} onClick={goToSection(sectionId)}>
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          className="mtog site-btn--motion site-btn--motion--menu"
          id="mtog"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={toggleMenu}
        >
          <span className="sq" aria-hidden="true" />
          <span className="lb" aria-hidden="true">
            <span>Menu</span>
            <span>Close</span>
          </span>
        </button>
      </header>

      <div
        className={`mnav${menuOpen && menuVisible ? ' is-open' : ''}`}
        id={menuId}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        hidden={!menuVisible}
      >
        <p className="mn-k">
          <span>
            <i />
            Index
          </span>
          <span>Jay Varmora — Designer &amp; Builder</span>
        </p>
        <nav aria-label="Menu">
          <ol className="mn-l">
            {MOBILE_LINKS.map(({ sectionId, num, label }) => (
              <li key={sectionId}>
                <a
                  href={`/#${sectionId}`}
                  onClick={goToSection(sectionId, { closeMenuAfter: true })}
                >
                  <span className="mn-n">{num}</span>
                  <span className="mn-t">{label}</span>
                  <span className="mn-a" aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mn-f">
          <a className="m" href="mailto:jay@example.com">
            jay@example.com
          </a>
          <span className="so">
            <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
            <a href="https://www.awwwards.com/" target="_blank" rel="noopener noreferrer">
              Awwwards ↗
            </a>
          </span>
        </div>
      </div>

      <ThemeToggle embed dock />
    </>
  )
}