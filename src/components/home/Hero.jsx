import { useEffect, useState } from 'react'
import Button from '../ui/Button'
import SocialIcons from '../ui/SocialIcons'

export default function Hero({ showPhoto = false }) {
  const [offset, setOffset] = useState(0)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !showPhoto) return undefined

    function onScroll() {
      setOffset(Math.min(window.scrollY, 420) * 0.22)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [showPhoto])

  return (
    <section className={`relative min-h-[84svh] overflow-hidden sm:min-h-[100svh] ${showPhoto ? 'bg-bg' : ''}`}>
      {showPhoto ? (
        <>
          <div
            className="absolute inset-0 h-[118%] w-full will-change-transform"
            style={{ transform: `translate3d(0, ${offset}px, 0)` }}
          >
            <div className="hero-image h-full w-full" />
          </div>
          <div className="absolute inset-0 bg-linear-to-t from-bg via-bg/65 to-black/35" />
        </>
      ) : (
        <div className="absolute inset-0 bg-linear-to-r from-bg/80 via-bg/35 to-bg/5 md:from-bg/65 md:via-bg/15 md:to-transparent" />
      )}

      <div className="container-site relative flex min-h-[84svh] flex-col justify-end pb-12 pt-28 sm:min-h-[100svh] md:pb-20 md:pt-32">
        <div className="hero-copy mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/4 px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-[#f5f0e8]/80 backdrop-blur-sm">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#a68a64]" />
          Creative production studio
        </div>

        <h1 className="hero-copy max-w-4xl font-display text-[clamp(2.35rem,10vw,6.2rem)] leading-[0.9] tracking-[-0.05em] text-[#f5f0e8]">
          Zeal Icon
          <span className="hero-accent-text hero-copy-delay mt-1 block italic [text-shadow:0_2px_18px_rgb(0_0_0_/_0.45)] md:mt-2">
            Advertisement
          </span>
        </h1>

        <p className="hero-copy-late mt-5 max-w-xl text-[0.95rem] leading-7 text-[#f5f0e8]/72 md:mt-6 md:text-[1.09rem]">
          We frame brand stories through cinematic photography, campaign visuals, and crafted media experiences built to move culture.
        </p>

        <div className="hero-copy-late mt-8 flex w-full flex-col gap-3 sm:mt-9 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <Button to="/contact" variant="cta" className="w-full px-6 py-3.5 text-[0.7rem] sm:w-auto sm:px-8 sm:py-4 sm:text-[0.72rem]">
            Contact us →
          </Button>
          <Button to="/photography" variant="solid" className="w-full px-6 py-3.5 text-[0.7rem] sm:w-auto sm:px-8 sm:py-4 sm:text-[0.72rem]">
            View portfolio
          </Button>
        </div>

        <div className="hero-copy-late relative z-0 mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-5 md:mt-10">
          <div>
            <p className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-[#f5f0e8]/60">
              Based in Bengaluru
            </p>
          </div>
          <SocialIcons size="md" />
        </div>
      </div>
    </section>
  )
}
