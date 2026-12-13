import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import RibbonBackground from '../ui/RibbonBackground'
import { getRouteMetadata } from '../../lib/seo'

export default function Layout() {
  const { pathname } = useLocation()
  const home = pathname === '/'
  const [ribbon, setRibbon] = useState(true)
  const handleNoWebGL = useCallback(() => setRibbon(false), [])

  // Swap the old static backdrop (body::before) for the live ribbon before first paint.
  useLayoutEffect(() => {
    if (!ribbon) return undefined
    document.documentElement.classList.add('ribbon-on')
    return () => document.documentElement.classList.remove('ribbon-on')
  }, [ribbon])

  // Keep the ribbon at full strength over the hero, then ease it back so page content stays readable.
  useEffect(() => {
    if (!ribbon) return undefined
    const root = document.documentElement
    let frame = 0
    function update() {
      frame = 0
      const progress = home ? Math.min(window.scrollY / (window.innerHeight * 0.8), 1) : 1
      root.style.setProperty('--ribbon-dim', (progress * 0.6).toFixed(3))
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
      root.style.removeProperty('--ribbon-dim')
    }
  }, [ribbon, home])

  useEffect(() => {
    const canonicalPath = pathname.replace(/\/+$/, '') || '/'
    const metadata = getRouteMetadata(canonicalPath)
    const siteUrl = new URL(import.meta.env.VITE_SITE_URL || window.location.origin).origin
    document.title = metadata.title

    function setMeta(attribute, key, content) {
      let tag = document.head.querySelector(`meta[${attribute}="${key}"]`)
      if (!tag) {
        tag = document.createElement('meta')
        tag.setAttribute(attribute, key)
        document.head.appendChild(tag)
      }
      tag.setAttribute('content', content)
    }

    setMeta('name', 'description', metadata.description)
    setMeta('name', 'robots', metadata.noIndex ? 'noindex,follow' : 'index,follow')
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', 'Zeal Icon Advertisement')
    setMeta('property', 'og:title', metadata.title)
    setMeta('property', 'og:description', metadata.description)
    setMeta('property', 'og:image', `${siteUrl}/website-content/hero.jpg`)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', metadata.title)
    setMeta('name', 'twitter:description', metadata.description)
    setMeta('name', 'twitter:image', `${siteUrl}/website-content/hero.jpg`)

    const canonical = document.head.querySelector('link[rel="canonical"]')
    if (metadata.noIndex) {
      canonical?.remove()
      document.head.querySelector('meta[property="og:url"]')?.remove()
      return
    }

    const canonicalLink = canonical || document.createElement('link')
    canonicalLink.rel = 'canonical'
    canonicalLink.href = `${siteUrl}${canonicalPath}`
    if (!canonical) document.head.appendChild(canonicalLink)
    setMeta('property', 'og:url', canonicalLink.href)
  }, [pathname])

  return (
    <div className="site-layout flex min-h-svh flex-col bg-bg text-fg">
      {ribbon && (
        <div className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh" aria-hidden="true">
          <RibbonBackground className="hero-copy" onUnsupported={handleNoWebGL} />
          <div
            className="absolute inset-0 bg-bg"
            style={{ opacity: 'var(--ribbon-dim, 0)' }}
          />
        </div>
      )}
      <Header />
      <main className={`relative z-0 flex-1 ${home ? '' : 'pt-20'}`}>
        <Outlet context={{ ribbon }} />
      </main>
      <Footer />
    </div>
  )
}
