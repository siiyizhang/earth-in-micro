import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import EurekaLogo from './components/EurekaLogo'

const EMAIL = 'eureka@eurekamicroscope.com'

/** Displacement maps for the glass navigation bar (see the #h-glass-* filters). Red bends sideways, green up and down. */
const GLASS_LENS_MAP = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none"%3E%3Cdefs%3E%3ClinearGradient id="x"%3E%3Cstop offset="0" stop-color="%23000"/%3E%3Cstop offset=".055" stop-color="%23800000"/%3E%3Cstop offset=".945" stop-color="%23800000"/%3E%3Cstop offset="1" stop-color="%23f00"/%3E%3C/linearGradient%3E%3ClinearGradient id="y" x2="0" y2="1"%3E%3Cstop offset="0" stop-color="%23000"/%3E%3Cstop offset=".36" stop-color="%23008000"/%3E%3Cstop offset=".64" stop-color="%23008000"/%3E%3Cstop offset="1" stop-color="%230f0"/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width="1000" height="100" fill="url%28%23x%29"/%3E%3Crect width="1000" height="100" fill="url%28%23y%29" style="mix-blend-mode:screen"/%3E%3C/svg%3E'
const GLASS_REED_MAP = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="2400" height="200"%3E%3Cdefs%3E%3ClinearGradient id="g"%3E%3Cstop offset="0" stop-color="%23008000"/%3E%3Cstop offset=".5" stop-color="%23808000"/%3E%3Cstop offset="1" stop-color="%23ff8000"/%3E%3C/linearGradient%3E%3Cpattern id="p" width="7" height="200" patternUnits="userSpaceOnUse"%3E%3Crect width="7" height="200" fill="url%28%23g%29"/%3E%3C/pattern%3E%3C/defs%3E%3Crect width="2400" height="200" fill="url%28%23p%29"/%3E%3C/svg%3E'

export function SiteHeader({ about = false }: { about?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    // Only Chromium can bend the backdrop through an SVG filter; other browsers keep the plain frosted glass.
    const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands ?? []
    if (brands.some(({ brand }) => brand === 'Chromium')) document.documentElement.classList.add('glass-refract')
    // The liquid lens (b) is the chosen finish; ?glass=a or ?glass=c still previews the others in separate tabs.
    const finish = new URLSearchParams(window.location.search).get('glass')
    document.documentElement.dataset.glass = finish === 'a' || finish === 'c' ? finish : 'b'
    // The CTA buttons use the solid finish (Siyi, 2026-12-09).
    document.documentElement.dataset.cta = 'b'
  }, [])

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [])

  const close = () => setMenuOpen(false)

  return <>
    <a className="ai-skip-link" href="#ai-main">Skip to content</a>

    <svg className="h-glass-defs" aria-hidden="true" focusable="false">
      {/* A · Fine rain: dense, fine ripples, like rain running down a window. */}
      <filter id="h-glass-a" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.03 0.17" numOctaves="3" seed="11" stitchTiles="stitch" result="waves" />
        <feGaussianBlur in="waves" stdDeviation="0.5" result="soft" />
        <feDisplacementMap in="SourceGraphic" in2="soft" scale="9" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* B · Liquid lens: clear in the middle, bending light only toward the rim, like a thick drop of glass. */}
      <filter id="h-glass-b" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={GLASS_LENS_MAP} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="lens" />
        {/* Real glass splits colour slightly at its rim: red, green and blue are bent by different amounts. */}
        <feDisplacementMap in="SourceGraphic" in2="lens" scale="30.6" xChannelSelector="R" yChannelSelector="G" result="bentR" />
        <feDisplacementMap in="SourceGraphic" in2="lens" scale="33" xChannelSelector="R" yChannelSelector="G" result="bentG" />
        <feDisplacementMap in="SourceGraphic" in2="lens" scale="36" xChannelSelector="R" yChannelSelector="G" result="bentB" />
        <feColorMatrix in="bentR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feColorMatrix in="bentG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
        <feColorMatrix in="bentB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
        <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg" />
        <feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" />
      </filter>
      {/* C · Reeded: fine vertical ribs, like fluted glass in a lab door. */}
      <filter id="h-glass-c" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={GLASS_REED_MAP} x="0" y="0" width="2400" height="200" preserveAspectRatio="none" result="reeds" />
        <feDisplacementMap in="SourceGraphic" in2="reeds" scale="12" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      {/* The same lens, gentler, for buttons: a small piece of glass bends light less. */}
      <filter id="h-glass-btn" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={GLASS_LENS_MAP} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="lens" />
        <feDisplacementMap in="SourceGraphic" in2="lens" scale="9" xChannelSelector="R" yChannelSelector="G" result="bentR" />
        <feDisplacementMap in="SourceGraphic" in2="lens" scale="11" xChannelSelector="R" yChannelSelector="G" result="bentG" />
        <feDisplacementMap in="SourceGraphic" in2="lens" scale="13" xChannelSelector="R" yChannelSelector="G" result="bentB" />
        <feColorMatrix in="bentR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
        <feColorMatrix in="bentG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
        <feColorMatrix in="bentB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
        <feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg" />
        <feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" />
      </filter>
    </svg>
    <header className="ai-header">
      <Link to="/" className="ai-brand" aria-label="Ureka home"><EurekaLogo style={{ height: 27 }} /></Link>
      <nav className={menuOpen ? 'ai-nav is-open' : 'ai-nav'} id="ai-navigation" aria-label="Main navigation">
        <a href={about ? '/#use-cases' : '#use-cases'} onClick={close}>Product</a>
        <a href={about ? '/#faq' : '#faq'} onClick={close}>FAQ</a>
        <Link to="/about" aria-current={about ? 'page' : undefined} onClick={close}>About</Link>
      </nav>
      <a href={about ? '/#waitlist-email' : '#waitlist-email'} className="ai-nav-cta" onClick={(event) => {
        const field = document.getElementById('waitlist-email')
        close()
        if (!field) return
        event.preventDefault()
        field.scrollIntoView({ behavior: 'smooth', block: 'center' })
        field.focus({ preventScroll: true })
      }}>Join the waitlist</a>
      <button type="button" className="ai-menu-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="ai-navigation" onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
    </header>
  </>
}

export function SiteFooter() {
  return <footer className="ai-footer">
      <Link to="/" aria-label="Ureka homepage"><EurekaLogo style={{ height: 24 }} /></Link>
      <span>Make microscopy more accessible</span>
      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      <Link to="/about">About Ureka</Link>
      <div className="ai-footer-base">
        <small>© {new Date().getFullYear()} Ureka! GmbH</small>
        <a className="ai-footer-eth" href="https://ethz.ch/en/industry/entrepreneurship.html" target="_blank" rel="noreferrer">
          <img src="/brand/eth-startup-logo-white.png" width="1040" height="184" alt="ETH Zurich Start-up" loading="lazy" />
        </a>
      </div>
  </footer>
}
