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

const LEGACY_HOME = '/old'

const MENU_MS = 800

function navSectionBase(sectionId, pathname) {
  if (sectionId === 'about') return LEGACY_HOME
  if (pathname === '/') return '/'
  return LEGACY_HOME
}

function navSectionHref(sectionId, pathname) {
  return `${navSectionBase(sectionId, pathname)}#${sectionId}`
}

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

        const base = navSectionBase(sectionId, pathname)

        const runScroll = () => {
          if (!scrollToTarget()) {
            requestAnimationFrame(() => {
              if (!scrollToTarget()) {
                window.setTimeout(scrollToTarget, 160)
              }
            })
          }
        }

        if (pathname !== base) {
          navigate({ pathname: base, hash: `#${sectionId}` })
          window.setTimeout(runScroll, 280)
        } else {
          window.history.replaceState(null, '', `${base}#${sectionId}`)
          runScroll()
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
        <div className="nav__bar">
          <a className="nav__mark" href="/" onClick={goTo('/')} aria-label="Jay Varmora, home">
            <span className="nav__logo" aria-hidden="true">
              J
            </span>
          </a>

          <nav className="nav__primary" aria-label="Primary">
            <ul className="nav__links" role="list">
              {DESKTOP_LINKS.map(({ sectionId, label }) => (
                <li key={sectionId} className="nav__item">
                  <a
                    className="nav__link"
                    href={navSectionHref(sectionId, pathname)}
                    onClick={goToSection(sectionId)}
                  >
                    {label}
                  </a>
                </li>
              ))}
              <li className="nav__item">
                <a className="nav__link" href="/old" onClick={goTo('/old')}>
                  Old
                </a>
              </li>
            </ul>
          </nav>

          <button
            type="button"
            className="nav__menu-button mtog"
            id="mtog"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={toggleMenu}
          >
            <svg
              className="nav__menu-icon"
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="2.75" y1="3.75" x2="13.25" y2="3.75" />
              <line x1="2.75" y1="8" x2="13.25" y2="8" />
            </svg>
          </button>
        </div>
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
                  href={navSectionHref(sectionId, pathname)}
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
            <li>
              <a href="/old" onClick={goTo('/old', { closeMenuAfter: true })}>
                <span className="mn-n">05</span>
                <span className="mn-t">Old</span>
                <span className="mn-a" aria-hidden="true">
                  →
                </span>
              </a>
            </li>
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