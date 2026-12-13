import { useEffect, useRef, useState } from 'react'
import Button from '../ui/Button'
import { studioContact } from '../../data/placeholderContent'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'

const initial = {
  name: '',
  email: '',
  phone: '',
  service: 'Wedding Shoots',
  message: '',
}

const serviceOptions = [
  'Wedding Shoots',
  'Pre-Wedding Shoots',
  'Corporate Events Shoots',
  'Promotional Shoots',
  'Interior Shoots',
  'Magazine (coming soon)',
  'Articles (coming soon)',
  'General inquiry',
]

export default function InquiryForm() {
  const [form, setForm] = useState(initial)
  const [status, setStatus] = useState('idle')
  const [errors, setErrors] = useState({})

  function update(field) {
    return (event) => {
      setForm((prev) => ({ ...prev, [field]: event.target.value }))
      setErrors((prev) => ({ ...prev, [field]: undefined, form: undefined }))
    }
  }

  async function onSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    const email = form.email.trim()
    const phone = form.phone.trim()
    const normalizedPhone = phone.replace(/[\s().-]/g, '')

    if (!form.name.trim()) nextErrors.name = 'Enter your name.'
    if (!phone) {
      nextErrors.phone = 'Enter your phone number.'
    } else if (!/^\+?\d{7,15}$/.test(normalizedPhone)) {
      nextErrors.phone = 'Enter a valid phone number, including country code if needed.'
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (!form.message.trim()) nextErrors.message = 'Enter a message.'

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      return
    }

    if (!isSupabaseConfigured || !supabase) {
      setErrors({
        form: `The inquiry service is not configured. Please email ${studioContact.email} directly.`,
      })
      return
    }

    setErrors({})
    setStatus('sending')
    try {
      const { error: insertError } = await supabase.from('inquiries').insert({
        name: form.name.trim(),
        email: email || null,
        phone,
        service: form.service,
        message: form.message.trim(),
      })
      if (insertError) throw insertError
      setStatus('sent')
      setForm(initial)
    } catch {
      setStatus('idle')
      setErrors({
        form: `We could not submit your inquiry. Please email ${studioContact.email} or contact us on WhatsApp.`,
      })
    }
  }

  if (status === 'sent') {
    return (
      <div className="py-2">
        <p className="text-sm text-muted">Sent</p>
        <h3 className="mt-2 font-sans text-xl font-medium text-fg">Thanks — we got your inquiry.</h3>
        <p className="mt-3 text-sm leading-7 text-muted">
          Our team will reply soon. For faster response, message us on WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            href={`https://wa.me/${studioContact.whatsapp}?text=${encodeURIComponent(
              'Hi, I just submitted an inquiry on the website.',
            )}`}
          >
            WhatsApp us →
          </Button>
          <Button ghost onClick={() => setStatus('idle')}>
            Send another
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5" noValidate>
      <Field label="Name *" htmlFor="inq-name">
        <input
          id="inq-name"
          className="field"
          required
          maxLength={120}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'inq-name-error' : undefined}
          value={form.name}
          onChange={update('name')}
          placeholder="Your name"
          autoComplete="name"
        />
        {errors.name ? <FieldError id="inq-name-error">{errors.name}</FieldError> : null}
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone *" htmlFor="inq-phone">
          <input
            id="inq-phone"
            className="field"
            type="tel"
            required
            maxLength={32}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'inq-phone-error' : undefined}
            value={form.phone}
            onChange={update('phone')}
            placeholder="+91 ..."
            autoComplete="tel"
          />
          {errors.phone ? <FieldError id="inq-phone-error">{errors.phone}</FieldError> : null}
        </Field>
        <Field label="Email" htmlFor="inq-email">
          <input
            id="inq-email"
            type="email"
            className="field"
            value={form.email}
            onChange={update('email')}
            placeholder="you@email.com"
            autoComplete="email"
            maxLength={254}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'inq-email-error' : undefined}
          />
          {errors.email ? <FieldError id="inq-email-error">{errors.email}</FieldError> : null}
        </Field>
      </div>

      <Field label="Interested in" htmlFor="inq-service">
        <StyledSelect
          id="inq-service"
          value={form.service}
          options={serviceOptions}
          onChange={(service) => setForm((prev) => ({ ...prev, service }))}
        />
      </Field>

      <Field label="Message *" htmlFor="inq-message">
        <textarea
          id="inq-message"
          className="field min-h-37 resize-y"
          value={form.message}
          onChange={update('message')}
          placeholder="Tell us about your event, date, and location..."
          required
          maxLength={5000}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'inq-message-error' : undefined}
        />
        {errors.message ? <FieldError id="inq-message-error">{errors.message}</FieldError> : null}
      </Field>

      {errors.form ? <p role="alert" className="text-sm text-muted">{errors.form}</p> : null}

      <div className="pt-1">
        <Button type="submit" variant="cta" glow={false} disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending…' : 'Send inquiry →'}
        </Button>
      </div>
    </form>
  )
}

function StyledSelect({ id, value, options, onChange }) {
  const [open, setOpen] = useState(false)
  const selectedIndex = Math.max(0, options.indexOf(value))
  const [activeIndex, setActiveIndex] = useState(selectedIndex)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const listRef = useRef(null)
  const typeaheadRef = useRef({ query: '', time: 0 })

  useEffect(() => {
    if (!open) return undefined

    function handlePointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  useEffect(() => {
    if (!open) return
    listRef.current?.focus()
    listRef.current
      ?.querySelector(`[data-option-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  function close() {
    setOpen(false)
    triggerRef.current?.focus()
  }

  function choose(index) {
    onChange(options[index])
    close()
  }

  function handleTriggerKeyDown(event) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    setActiveIndex(selectedIndex)
    setOpen(true)
  }

  function handleListKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const offset = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((index) => (index + offset + options.length) % options.length)
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      setActiveIndex(event.key === 'Home' ? 0 : options.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(activeIndex)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      close()
    } else if (event.key === 'Tab') {
      setOpen(false)
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = event.timeStamp
      const query = now - typeaheadRef.current.time < 700
        ? `${typeaheadRef.current.query}${event.key.toLowerCase()}`
        : event.key.toLowerCase()
      typeaheadRef.current = { query, time: now }
      const searchQuery = [...query].every((character) => character === query[0])
        ? query[0]
        : query
      for (let offset = 1; offset <= options.length; offset += 1) {
        const index = (activeIndex + offset) % options.length
        if (options[index].toLowerCase().startsWith(searchQuery)) {
          setActiveIndex(index)
          break
        }
      }
    }
  }

  return (
    <div className="inquiry-select" ref={rootRef}>
      <button
        id={id}
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-activedescendant={open ? `${id}-option-${activeIndex}` : undefined}
        className="field inquiry-select-trigger"
        onClick={() => {
          setActiveIndex(selectedIndex)
          setOpen((wasOpen) => !wasOpen)
        }}
        onKeyDown={handleTriggerKeyDown}
      >
        <span>{value}</span>
        <span className="inquiry-select-chevron" aria-hidden="true" />
      </button>
      {open ? (
        <ul
          id={`${id}-listbox`}
          ref={listRef}
          role="listbox"
          tabIndex={-1}
          aria-label="Interested in"
          aria-activedescendant={`${id}-option-${activeIndex}`}
          className="inquiry-select-menu"
          onKeyDown={handleListKeyDown}
        >
          {options.map((option, index) => (
            <li
              id={`${id}-option-${index}`}
              key={option}
              role="option"
              aria-selected={option === value}
              data-active={index === activeIndex}
              data-option-index={index}
              className="inquiry-select-option"
              onPointerMove={() => setActiveIndex(index)}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
            >
              {option}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function Field({ label, htmlFor, children }) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="mb-2 block text-sm text-muted">
        {label}
      </label>
      {children}
    </div>
  )
}

function FieldError({ id, children }) {
  return <p id={id} role="alert" className="mt-2 text-sm text-muted">{children}</p>
}
