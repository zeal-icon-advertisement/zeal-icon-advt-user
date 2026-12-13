import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { services } from '../../data/placeholderContent'
import SoonBadge from '../ui/SoonBadge'
import Button from '../ui/Button'
import Reveal from '../ui/Reveal'

const featuredWork = [
  {
    title: 'Editorial stories',
    category: 'Print & digital',
    description: 'Magazine framing, visual narratives and polished campaign direction.',
    image: '/website-content/mag-01.jpg',
  },
  {
    title: 'Brand campaigns',
    category: 'Commercial',
    description: 'Fine-tuned product imagery for brands that need clean, premium storytelling.',
    image: '/website-content/cta.jpg',
  },
  {
    title: 'Celebration films',
    category: 'Wedding & events',
    description: 'Cinematic coverage designed to feel intimate, elevated and deeply human.',
    image: '/website-content/wedding-cover.jpg',
  },
]

export default function Services() {
  const trackRef = useRef(null)
  const pausedRef = useRef(false)
  const pointerInsideRef = useRef(false)
  const focusInsideRef = useRef(false)
  const manualPauseRef = useRef(false)
  const stopAnimationRef = useRef(() => {})
  const startAnimationRef = useRef(() => {})
  const [manuallyPaused, setManuallyPaused] = useState(false)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return undefined

    let offset = 0
    let frame = 0
    const speed = 0.55
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    function tick() {
      frame = 0
      if (reducedMotion.matches || pausedRef.current || manualPauseRef.current) return

      const half = track.scrollWidth / 2
      if (half > 0) {
        offset += speed
        if (offset >= half) offset -= half
        track.style.transform = `translate3d(${-offset}px, 0, 0)`
      }
      frame = requestAnimationFrame(tick)
    }

    function stop() {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
    }

    function start() {
      if (!frame && !reducedMotion.matches && !pausedRef.current && !manualPauseRef.current) {
        frame = requestAnimationFrame(tick)
      }
    }

    function onMotionPreferenceChange() {
      if (reducedMotion.matches) {
        stop()
        track.style.transform = ''
      } else {
        start()
      }
    }

    stopAnimationRef.current = stop
    startAnimationRef.current = start
    onMotionPreferenceChange()
    reducedMotion.addEventListener('change', onMotionPreferenceChange)

    return () => {
      stop()
      reducedMotion.removeEventListener('change', onMotionPreferenceChange)
      stopAnimationRef.current = () => {}
      startAnimationRef.current = () => {}
    }
  }, [])

  function updateInteractionPause() {
    pausedRef.current = pointerInsideRef.current || focusInsideRef.current
    if (pausedRef.current) stopAnimationRef.current()
    else startAnimationRef.current()
  }

  function leavePointerInteraction(event) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
    pointerInsideRef.current = false
    updateInteractionPause()
  }

  function leaveFocusInteraction(event) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return
    focusInsideRef.current = false
    updateInteractionPause()
  }

  function toggleManualPause() {
    const next = !manualPauseRef.current
    manualPauseRef.current = next
    setManuallyPaused(next)
    if (next) stopAnimationRef.current()
    else startAnimationRef.current()
  }

  return (
    <section className="border-t border-line bg-[#151515]">
      <div className="py-16 md:py-24">
        <div className="container-site mb-8 flex flex-col gap-5 md:mb-10 md:flex-row md:items-end md:justify-between md:gap-5">
          <Reveal>
            <p className="label text-text-accent">Services</p>
            <h2 className="mt-3 font-display text-4xl leading-[0.95] md:text-5xl">What we offer</h2>
          </Reveal>
          <div className="flex items-center gap-3">
            <Reveal delay={80}>
              <Button to="/contact" variant="cta" className="w-full sm:w-auto">
                Contact us →
              </Button>
            </Reveal>
            <button
              type="button"
              className="glass-control inline-flex size-10 shrink-0 items-center justify-center text-fg transition hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
              aria-label={manuallyPaused ? 'Resume services animation' : 'Pause services animation'}
              aria-pressed={manuallyPaused}
              title={manuallyPaused ? 'Resume services animation' : 'Pause services animation'}
              onClick={toggleManualPause}
            >
              {manuallyPaused ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M7 5h4v14H7zm6 0h4v14h-4z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <div className="container-site mb-12 grid gap-5 md:grid-cols-3">
          {featuredWork.map((item, index) => (
            <Reveal key={item.title} delay={index * 70}>
              <article className="group overflow-hidden rounded-[28px] border border-white/10 bg-[#1b1b1b] shadow-[0_18px_40px_rgba(0,0,0,0.24)] transition duration-300 hover:-translate-y-1 hover:border-[#a68a64]/60">
                <div className="overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-64 w-full object-cover transition duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="space-y-4 p-6">
                  <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-[#d7c7a8]">{item.category}</p>
                  <h3 className="font-display text-3xl leading-[0.95] text-[#f5f0e8]">{item.title}</h3>
                  <p className="text-sm leading-6 text-[#a5a5a5]">{item.description}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div
          className="services-marquee-mask"
          role="region"
          aria-label="Photography and editorial services"
          tabIndex={0}
          onPointerEnter={() => {
            pointerInsideRef.current = true
            updateInteractionPause()
          }}
          onPointerLeave={leavePointerInteraction}
          onFocusCapture={() => {
            focusInsideRef.current = true
            updateInteractionPause()
          }}
          onBlurCapture={leaveFocusInteraction}
        >
          <div ref={trackRef} className="services-marquee">
            <ServiceTrack />
            <ServiceTrack ariaHidden />
          </div>
        </div>
      </div>
    </section>
  )
}

function ServiceTrack({ ariaHidden = false }) {
  return (
    <div className={`flex gap-4 pe-4 ${ariaHidden ? 'services-track-clone' : ''}`} aria-hidden={ariaHidden || undefined} inert={ariaHidden || undefined}>
      {services.map((service) => {
        const soon = service.status === 'soon'
        return (
          <Link
            key={service.id}
            to={service.href}
            className="glass group flex min-h-[220px] w-[min(78vw,320px)] shrink-0 flex-col justify-between border border-white/10 bg-[#1b1b1b] p-6 transition duration-500 hover:-translate-y-1 hover:border-[#a68a64]/60"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="label text-subtle">
                {service.kind === 'photography' ? 'Photography' : 'Editorial'}
              </p>
              {soon ? <SoonBadge /> : null}
            </div>
            <div>
              <h3 className="mt-8 font-display text-[1.85rem] leading-[1.02] md:text-[2.15rem]">
                {service.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-[#a5a5a5]">{service.description}</p>
              <p className="mt-5 text-[0.64rem] font-semibold uppercase tracking-[0.18em] text-[#d7c7a8] transition duration-300 group-hover:text-white">
                {soon ? 'Coming soon →' : 'View photography →'}
              </p>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
