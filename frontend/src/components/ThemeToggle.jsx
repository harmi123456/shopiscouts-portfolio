import { useTheme } from '../theme/ThemeProvider'
import './ThemeToggle.css'

function SunIcon({ className, variant = 'stroke' }) {
  const dots =
    variant === 'dots'
      ? [
          [12, 5.25],
          [16.95, 7.05],
          [18.75, 12],
          [16.95, 16.95],
          [12, 18.75],
          [7.05, 16.95],
          [5.25, 12],
          [7.05, 7.05],
        ]
      : null

  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle
        className="theme-toggle__sun-core"
        cx="12"
        cy="12"
        r="3.85"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
      />
      {dots ? (
        <g className="theme-toggle__sun-dots">
          {dots.map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="1.1" fill="currentColor" />
          ))}
        </g>
      ) : (
        <g className="theme-toggle__sun-dots theme-toggle__sun-dots--solid">
          {[
            [12, 5.25],
            [16.95, 7.05],
            [18.75, 12],
            [16.95, 16.95],
            [12, 18.75],
            [7.05, 16.95],
            [5.25, 12],
            [7.05, 7.05],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="1.15" fill="currentColor" />
          ))}
          <circle cx="12" cy="12" r="4.15" fill="currentColor" />
        </g>
      )}
    </svg>
  )
}

function MoonIcon({ className, filled = false }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        className="theme-toggle__moon-shape"
        d="M18.85 15.1A7.35 7.35 0 0 1 8.9 4.55 7.25 7.25 0 1 0 18.85 15.1Z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function ThemeToggle({ embed = false, wordmark = false, logo = false, dock = false }) {
  const { isDark, toggleTheme } = useTheme()

  const classes = ['theme-toggle']
  if (embed) classes.push('theme-toggle--embed')
  if (wordmark) classes.push('theme-toggle--wordmark')
  if (logo) classes.push('theme-toggle--logo')
  if (dock) classes.push('theme-toggle--dock')
  if (isDark) classes.push('is-dark')

  return (
    <button
      type="button"
      className={classes.join(' ')}
      onClick={toggleTheme}
      aria-pressed={!isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <span className="theme-toggle__track" aria-hidden="true">
        <span className="theme-toggle__scene" />
        <span className="theme-toggle__glyph theme-toggle__glyph--moon">
          <MoonIcon className="theme-toggle__icon" />
        </span>
        <span className="theme-toggle__glyph theme-toggle__glyph--sun">
          <SunIcon className="theme-toggle__icon" variant="dots" />
        </span>
        <span className={`theme-toggle__thumb${isDark ? '' : ' is-light'}`}>
          <span className="theme-toggle__thumb-icon" aria-hidden="true">
            <MoonIcon className="theme-toggle__icon theme-toggle__icon--thumb theme-toggle__icon--thumb-moon" filled />
            <SunIcon className="theme-toggle__icon theme-toggle__icon--thumb theme-toggle__icon--thumb-sun" variant="solid" />
          </span>
        </span>
      </span>
      {!embed ? (
        <span className="theme-toggle__label" aria-hidden="true">
          {isDark ? 'Dark' : 'Light'}
        </span>
      ) : null}
    </button>
  )
}