import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { submitContactForm } from './contactSubmit.js'
import ButtonArrow from '../ui/ButtonArrow.jsx'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[\d\s+().-]{7,24}$/
const DRAWER_MS = 680

export default function ContactDrawer({ open, onClose }) {
  const titleId = useId()
  const descId = useId()
  const panelRef = useRef(null)
  const firstFieldRef = useRef(null)
  const closeTimer = useRef(null)
  const [render, setRender] = useState(false)
  const [visible, setVisible] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [statusText, setStatusText] = useState('')

  const validate = useCallback(() => {
    const next = {}
    if (!name.trim()) next.name = 'Name is required.'
    if (!email.trim()) next.email = 'Email is required.'
    else if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email address.'
    if (!phone.trim()) next.phone = 'Contact number is required.'
    else if (!PHONE_RE.test(phone.trim())) next.phone = 'Enter a valid contact number.'
    if (!message.trim()) next.message = 'Project details are required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }, [name, email, phone, message])

  const resetForm = useCallback(() => {
    setName('')
    setEmail('')
    setPhone('')
    setMessage('')
    setErrors({})
    setStatus('idle')
    setStatusText('')
  }, [])

  const handleClose = useCallback(() => {
    if (status === 'loading') return
    onClose()
    window.setTimeout(resetForm, DRAWER_MS + 80)
  }, [onClose, resetForm, status])

  useEffect(() => {
    window.clearTimeout(closeTimer.current)
    if (open) {
      setRender(true)
      closeTimer.current = window.setTimeout(() => {
        requestAnimationFrame(() => setVisible(true))
      }, 16)
      return undefined
    }
    setVisible(false)
    closeTimer.current = window.setTimeout(() => setRender(false), DRAWER_MS)
    return () => window.clearTimeout(closeTimer.current)
  }, [open])

  useEffect(() => {
    if (!render) return undefined

    const wrapper = document.getElementById('smooth-wrapper')
    const prevHtml = document.documentElement.style.overflow
    const prevWrapper = wrapper?.style.overflow ?? ''

    document.documentElement.style.overflow = 'hidden'
    if (wrapper) wrapper.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      firstFieldRef.current?.focus()
    }, DRAWER_MS * 0.45)

    const onKeyDown = (event) => {
      if (event.key === 'Escape') handleClose()
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', onKeyDown)
      document.documentElement.style.overflow = prevHtml
      if (wrapper) wrapper.style.overflow = prevWrapper
    }
  }, [render, visible, handleClose])

  useEffect(() => () => window.clearTimeout(closeTimer.current), [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (status === 'loading') return
    if (!validate()) return

    setStatus('loading')
    setStatusText('')
    try {
      await submitContactForm({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
      })
      setStatus('success')
      setStatusText('Thanks — your message was sent. I will get back to you soon.')
    } catch (err) {
      setStatus('error')
      const fallback =
        'Something went wrong. Please try again or email jayvarmora16@gmail.com.'
      setStatusText(err instanceof Error && err.message ? err.message : fallback)
    }
  }

  const handleBackdropClick = () => {
    handleClose()
  }

  if (typeof document === 'undefined' || !render) return null

  return createPortal(
    <div
      className={`contact-drawer${visible ? ' is-open' : ''}`}
      aria-hidden={!visible}
    >
      <div className="contact-drawer__backdrop" onClick={handleBackdropClick} aria-hidden />
      <div
        ref={panelRef}
        className="contact-drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={statusText ? descId : undefined}
      >
        <div className="contact-drawer__head">
          <h2 id={titleId} className="contact-drawer__title">
            Get in touch
          </h2>
          <button
            type="button"
            className="contact-drawer__close site-btn--motion site-btn--motion--icon"
            onClick={handleClose}
            aria-label="Close contact form"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
              <path
                d="M6 6l12 12M18 6L6 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {status === 'success' ? (
          <p id={descId} className="contact-drawer__status contact-drawer__status--ok" role="status">
            {statusText}
          </p>
        ) : (
          <form className="contact-drawer__form" onSubmit={handleSubmit} noValidate>
            <label className="contact-drawer__field">
              <span className="contact-drawer__label">Name</span>
              <input
                ref={firstFieldRef}
                type="text"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="contact-drawer__input"
                disabled={status === 'loading'}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? `${titleId}-name-err` : undefined}
              />
              {errors.name ? (
                <span id={`${titleId}-name-err`} className="contact-drawer__error" role="alert">
                  {errors.name}
                </span>
              ) : null}
            </label>

            <label className="contact-drawer__field">
              <span className="contact-drawer__label">Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="contact-drawer__input"
                disabled={status === 'loading'}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? `${titleId}-email-err` : undefined}
              />
              {errors.email ? (
                <span id={`${titleId}-email-err`} className="contact-drawer__error" role="alert">
                  {errors.email}
                </span>
              ) : null}
            </label>

            <label className="contact-drawer__field">
              <span className="contact-drawer__label">Contact number</span>
              <input
                type="tel"
                name="phone"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="contact-drawer__input"
                disabled={status === 'loading'}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? `${titleId}-phone-err` : undefined}
              />
              {errors.phone ? (
                <span id={`${titleId}-phone-err`} className="contact-drawer__error" role="alert">
                  {errors.phone}
                </span>
              ) : null}
            </label>

            <label className="contact-drawer__field">
              <span className="contact-drawer__label">Description / Project Details</span>
              <textarea
                name="message"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="contact-drawer__input contact-drawer__input--area"
                disabled={status === 'loading'}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? `${titleId}-msg-err` : undefined}
              />
              {errors.message ? (
                <span id={`${titleId}-msg-err`} className="contact-drawer__error" role="alert">
                  {errors.message}
                </span>
              ) : null}
            </label>

            {status === 'error' && statusText ? (
              <p id={descId} className="contact-drawer__status contact-drawer__status--err" role="alert">
                {statusText}
              </p>
            ) : null}

            <button
              type="submit"
              className="contact-drawer__submit site-btn--motion"
              disabled={status === 'loading'}
              aria-busy={status === 'loading'}
            >
              <span>{status === 'loading' ? 'Sending…' : 'Submit'}</span>
              {status === 'loading' ? null : <ButtonArrow />}
            </button>
          </form>
        )}
      </div>
    </div>,
    document.body,
  )
}