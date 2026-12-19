import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Helmet } from 'react-helmet-async'
import { SiteHeader, SiteFooter } from './SiteChrome'
import AIParticles from './AIParticles'
import PaperParticles from './PaperParticles'
import { subscribeMailchimp } from './components/MailchimpForm'
import CameraPanels from './CameraPanels'
import './ai.css'
import './home.css'

const EMAIL = 'eureka@eurekamicroscope.com'
const CALL_URL = 'https://calendly.com/eureka-eurekamicroscope/30min'

/** Marks links that leave the site. */
function External() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

/** Loads and plays a muted video only once it is near the viewport. */
function LazyVideo({ src, poster, label, play, className }: { src: string; poster?: string; label: string; play: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [showControls, setShowControls] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    let visible = false
    let disposed = false

    function syncPlayback() {
      if (!video) return
      if (!visible || document.hidden || !play) {
        video.pause()
        return
      }
      video.muted = true
      video.play().catch(() => {
        if (!disposed && visible && !document.hidden && video.paused) setShowControls(true)
      })
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncPlayback()
    })
    observer.observe(video)
    document.addEventListener('visibilitychange', syncPlayback)
    return () => {
      disposed = true
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncPlayback)
    }
  }, [play, src])

  return <video ref={ref} className={className} src={src} poster={poster} muted loop playsInline
    preload="none" controls={!play || showControls} aria-label={label} />
}

const heroScenes = [
  { file: 'lake', label: 'Alpine lake' },
  { file: 'pond', label: 'Pond' },
  { file: 'river', label: 'River' },
  { file: 'coast', label: 'Coast' },
  { file: 'wetland', label: 'Wetland' },
]

const SCENE_SECONDS = 4.5

/** Field scenes behind the hero headline, cross-fading one after another. */
function HeroScenes({ animate }: { animate: boolean }) {
  const [current, setCurrent] = useState(0)
  const [previous, setPrevious] = useState(-1)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 1200)
    return () => window.clearTimeout(timer)
  }, [])
  useEffect(() => {
    if (!animate || !ready) return
    const timer = window.setInterval(() => {
      setCurrent((index) => { setPrevious(index); return (index + 1) % heroScenes.length })
    }, SCENE_SECONDS * 1000)
    return () => window.clearInterval(timer)
  }, [animate, ready])
  return <div className="h-scenes" aria-hidden="true">
    {heroScenes.map((scene, index) => (index === 0 || ready) && <img
      key={scene.file}
      className={index === current ? 'is-active' : index === previous ? 'is-prev' : undefined}
      src={`/images/hero-scenes/${scene.file}.webp`}
      srcSet={`/images/hero-scenes/${scene.file}-1280.webp 1280w, /images/hero-scenes/${scene.file}.webp 1920w`}
      sizes="100vw"
      alt=""
      decoding="async"
    />)}
  </div>
}

const counters = [
  { mode: 0, label: 'Count' },
  { mode: 2, label: 'Measure' },
  { mode: 1, label: 'Identify' },
]

function CountingDemo({ animate }: { animate: boolean }) {
  const [index, setIndex] = useState(0)
  const current = counters[index]
  return <figure className="h-demo">
    <div className={`ai-particle-stage ai-particle-mode-${current.mode} h-demo-stage`}>
      <span className="h-demo-flag">In development</span>
      <PaperParticles key={current.mode} mode={current.mode} animate={animate} onCycleComplete={() => setIndex(i => (i + 1) % counters.length)} />
    </div>
    <div className="h-demo-tabs" data-comment-interactive="" role="group" aria-label="Choose an analysis">
      {counters.map((item, i) => <button type="button" key={item.mode} aria-pressed={i === index} onClick={() => setIndex(i)}>{item.label}</button>)}
    </div>
  </figure>
}

const useCases = [
  {
    id: 'field-check',
    title: 'Lab-quality images in the field',
    points: ['Live view on your phone, tablet, or laptop', 'Plankton, algae, protists, fungi, and macroinvertebrates'],
  },
  {
    id: 'two-magnifications',
    title: 'Two magnifications at once',
    points: ['Macroinvertebrates and small plankton with one microscope', 'Scan the sample in the overview, then examine anything of interest in the close-up'],
  },
  {
    id: 'count-identify',
    title: 'Less time, higher reproducibility',
    points: ['Work with counting chambers, slides, Petri dishes and well plates', 'Raw images saved for further analysis and quality control'],
  },
]

// Algae imaged with Ureka, shown under the field use case's bullets (Siyi, 2026-12-09).
const fieldGallery = <ul className="h-field-gallery" aria-label="Algae imaged with Ureka">
  {Array.from({ length: 10 }, (_, i) => <li key={i}><img src={`/images/plankton/plankton-${String(i + 1).padStart(2, '0')}.png`} width="328" height="334" loading="lazy" alt="" /></li>)}
</ul>

const partners = [
  { name: 'Swiss Federal Institute of Aquatic Science and Technology (Eawag)', url: 'https://www.eawag.ch/en/', people: [
    { name: 'Dr. Daniel Odermatt', image: '/images/testimonials/odermatt.jpg' },
    { name: 'Dr. Francesco Pomati', image: '/images/design-partners/francesco-pomati.jpg' },
    { name: 'Marta Reyes', image: '/images/design-partners/marta-reyes.jpg' },
  ] },
  { name: 'Zurich University of Applied Sciences (ZHAW)', url: 'https://www.zhaw.ch/en/', people: [{ name: 'Dr. Dominik Refardt', image: '/images/design-partners/dominik-refardt.webp' }] },
  { name: 'University of Zurich', url: 'https://www.uzh.ch/en.html', people: [{ name: 'Prof. Thomas Posch', image: '/images/design-partners/thomas-posch.jpeg' }] },
  { name: 'University of Basel', url: 'https://www.biozentrum.unibas.ch/', people: [{ name: 'Dr. Adrià Nogales Moral', image: '/images/design-partners/adria-nogales-moral.jpg' }] },
  { name: 'Austrian Academy of Sciences', url: 'https://www.oeaw.ac.at/gmi/', people: [{ name: 'Dr. Manon Demulder', image: '/images/testimonials/csm_Manon_Demulder_GL_v2_468fc0b100.jpg' }] },
  { name: 'Water and Soil Protection Laboratory (GBL), Canton of Bern', url: 'https://www.bvd.be.ch/de/start/dienstleistungen/gewaesser--und-bodenschutzlabor.html', people: [{ name: 'Stefanie Eyring', image: '/images/design-partners/stefanie-eyring.jpg' }] },
]

const faqs = [
  { q: 'What does it cost?', a: 'Ureka is priced below $1,000.' },
  { q: 'When can I get one?', a: 'Pilot units ship from summer 2027.' },
  { q: 'Can I use the software with the microscope I already have?', a: 'The analysis is tuned to Ureka’s optics and calibration.' },
  { q: 'Who owns my images and results?', a: 'You do. You can export all original images and results at any time.' },
  { q: 'Does it work without internet in the field?', a: 'Yes. You can capture, view and analyse images offline in the field.' },
]

const SITE = 'https://eurekamicroscope.com'
const SHARE_IMAGE = `${SITE}/brand/ureka-og-river.jpg`
const PAGE_TITLE = 'Portable AI microscope | Aquatic ecology | Aquaculture | Plankton | Ureka'
const PAGE_DESCRIPTION = 'Ureka is a portable AI microscope for aquatic ecology. Identify and count plankton at the sampling site and check every result against its image.'

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'Ureka! GmbH',
      alternateName: ['Ureka', 'Ureka Microscope'],
      url: `${SITE}/`,
      logo: `${SITE}/brand/ureka-favicon-512.png`,
      email: EMAIL,
      description: PAGE_DESCRIPTION,
    },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Ureka', publisher: { '@id': `${SITE}/#organization` } },
    {
      '@type': 'WebPage',
      '@id': `${SITE}/#webpage`,
      url: `${SITE}/`,
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      isPartOf: { '@id': `${SITE}/#website` },
      about: { '@id': `${SITE}/#organization` },
      primaryImageOfPage: SHARE_IMAGE,
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE}/#faq`,
      mainEntity: faqs.map(item => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })),
    },
  ],
}

/** Hero email capture. Signups go to the Mailchimp audience shared with /leisure, via /api/waitlist when the browser can't reach Mailchimp. */
const MAILCHIMP_URL = (import.meta.env.VITE_MAILCHIMP_LEISURE_URL as string) || ''

function WaitlistForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [email, setEmail] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const address = email.trim()
    setState('sending')
    try {
      // Same Mailchimp audience as the earlier waitlist forms (Siyi, 2026-12-09).
      // Ad blockers and company networks often block Mailchimp's script, so a
      // failed browser signup is retried from our own server (api/waitlist.js).
      await subscribeMailchimp(MAILCHIMP_URL, address).catch(async (mailchimpError) => {
        const response = await fetch('/api/waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: address }),
        })
        if (!response.ok) throw mailchimpError
      })
      setState('done')
    } catch {
      setState('error')
    }
  }
  if (state === 'done') return <p className="h-waitlist-done" role="status">You’re on the waitlist. We’ll write to {email.trim()} when pilot units are ready.</p>
  return <form className="h-waitlist" onSubmit={submit}>
    <label className="h-visually-hidden" htmlFor="waitlist-email">Email</label>
    <input id="waitlist-email" type="email" required autoComplete="email" placeholder="you@eurekamicroscope.com" value={email} onChange={(event) => setEmail(event.target.value)} />
    <button type="submit" className="ai-button ai-button-primary" disabled={state === 'sending'}>{state === 'sending' ? 'Joining…' : 'Join the waitlist'}</button>
    {state === 'error' && <p className="h-waitlist-error" role="alert">That didn’t go through. Email us at <a href={`mailto:${EMAIL}?subject=${encodeURIComponent('Waitlist')}&body=${encodeURIComponent(`Please add ${email.trim()} to the Ureka waitlist.`)}`}>{EMAIL}</a> and we’ll add you.</p>}
  </form>
}

const workflows = [
  { title: 'Aquaculture' },
  { title: 'Amateur scientists', value: 'hobby' },
  { title: 'Teaching' },
  { title: 'Aquatic ecology' },
]

function PilotForm() {
  const [purpose, setPurpose] = useState('')
  const [status, setStatus] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const get = (key: string) => String(data.get(key) ?? '').trim()
    const answers = [
      ['name', 'Name'],
      ['institution', 'Where I work'],
      ['email', 'Email'],
      ['samples', 'What I look at'],
      ['purpose', 'What I use it for'],
      ['bottleneck', 'Step that takes longest'],
      ['hours', 'Hours a month at the microscope'],
    ].filter(([key]) => get(key)).map(([key, label]) => `${label}: ${get(key)}`)
    const body = `Hello Ureka team,\n\nHere is how I use my microscope.\n\n${answers.join('\n')}${get('name') ? `\n\nBest,\n${get('name')}` : ''}`
    const subject = ['How I use my microscope', get('institution')].filter(Boolean).join(': ')
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setStatus(`Your email app should open with your answers filled in. If it doesn’t, write to ${EMAIL}.`)
  }
  return <form className="h-form" onSubmit={submit}>
    <div className="h-purpose">
      <label id="purpose-label" htmlFor="workflow-purpose">What do you use it for? (required)</label>
      <div className="h-banners" role="group" aria-labelledby="purpose-label">
        {workflows.map(({ title, value = title }) => (
          <button key={title} type="button" className="h-banner" aria-pressed={purpose === value}
            onClick={() => setPurpose(value)}>
            {title}
          </button>
        ))}
      </div>
      <input id="workflow-purpose" name="purpose" value={purpose} onChange={event => setPurpose(event.target.value)}
        required pattern=".*\S.*" placeholder="Choose above or type your own" />
    </div>
    <div className="h-form-fields">
      <label><span>What do you look at under the microscope? (optional)</span><input name="samples" placeholder="Plankton, gill swabs…" /></label>
      <label><span>Which step takes longest? (optional)</span><input name="bottleneck" placeholder="Sorting, counting…" /></label>
      <label><span>Roughly how many hours a month at the microscope? (optional)</span><input name="hours" inputMode="decimal" placeholder="6" /></label>
      <label><span>Name (optional)</span><input name="name" autoComplete="name" /></label>
      <label><span>Where do you work? (optional)</span><input name="institution" autoComplete="organization" /></label>
      <label><span>Email (optional)</span><input name="email" type="email" autoComplete="email" /></label>
    </div>
    <div className="h-form-actions">
      <a href={CALL_URL} target="_blank" rel="noreferrer" className="h-link">Rather talk it through? Book a 30-minute call <External /></a>
      <button type="submit" className="ai-button ai-button-primary">Share your use case</button>
    </div>
    <p className="h-form-status" role="status">{status}</p>
  </form>
}

export default function AppAI() {
  const [motionEnabled, setMotionEnabled] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const heroVideo = useRef<HTMLVideoElement>(null)

  // Cross-page links can arrive before this lazy route has mounted.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (!['faq', 'use-cases', 'two-magnifications', 'waitlist-email', 'pilot', 'cameras'].includes(id)) return
    const target = document.getElementById(id)
    target?.scrollIntoView({ block: id === 'waitlist-email' ? 'center' : 'start', behavior: 'instant' })
    if (id === 'waitlist-email') target?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setMotionEnabled(!preference.matches)
    preference.addEventListener('change', sync)
    return () => preference.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const video = heroVideo.current
    if (!video) return
    if (motionEnabled) video.play().catch(() => {})
    else video.pause()
  }, [motionEnabled])

  return <div className="ai-page h-page" data-motion={motionEnabled ? 'running' : 'paused'}>
    <div className="ai-ambient-layer"><AIParticles variant="ambient" animate={motionEnabled} /></div>
    <Helmet>
      <title>{PAGE_TITLE}</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <link rel="canonical" href={`${SITE}/`} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Ureka" />
      <meta property="og:title" content="Portable AI microscope | Aquatic ecology | Aquaculture | Plankton | Ureka" />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={`${SITE}/`} />
      <meta property="og:image" content={SHARE_IMAGE} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="The Ureka portable microscope and its phone app showing a live view of plankton, in front of researchers sampling from a raft on a river" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="Portable AI microscope | Aquatic ecology | Aquaculture | Plankton | Ureka" />
      <meta name="twitter:description" content={PAGE_DESCRIPTION} />
      <meta name="twitter:image" content={SHARE_IMAGE} />
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Helmet>
    <SiteHeader />

    <main id="ai-main">
      <section className="ai-section h-hero">
        <HeroScenes animate={motionEnabled} />
        <a className="h-hero-eth" href="https://ethz.ch/en/industry/entrepreneurship.html" target="_blank" rel="noreferrer">
          <img src="/brand/eth-startup-logo-vertical-white.png" width="600" height="294" alt="ETH Zurich Start-up" />
        </a>
        <div className="h-hero-copy">
          <h1>Know your sample, immediately</h1>
          <p className="h-lede">An AI-powered portable microscope to accelerate discoveries.</p>
          <div className="h-actions">
            <WaitlistForm />
            <a href="#pilot" className="h-link">Share your use case with us</a>
          </div>
        </div>
        <div className="h-hero-stage">
          <figure className="h-hero-device">
            <img src="/images/product/ureka-device-cutout.webp" srcSet="/images/product/ureka-device-cutout-640.webp 640w, /images/product/ureka-device-cutout.webp 1100w" sizes="(max-width: 700px) 80vw, 600px" width="1100" height="1211" fetchPriority="high" alt="The Ureka portable microscope in matte black, with the overview camera in the arm above the sample stage" />
          </figure>
          <figure className="h-hero-phone">
            <video ref={heroVideo} src="/video/phone video.mp4" poster="/video/posters/phone-live-view.jpg" muted loop playsInline autoPlay={motionEnabled} preload="metadata" aria-label="The Ureka phone app showing a live view of a Vorticella colony in a water sample" />
          </figure>
        </div>
        <div className="h-hero-partners">
          <p>Developed with</p>
          <ul>{partners.map(partner => <li key={partner.name}>
            <span className="h-avatars">{partner.people.map(person => <img key={person.name} src={person.image} alt="" width="44" height="44" loading="lazy" />)}</span>
            <a href={partner.url} target="_blank" rel="noreferrer">{partner.name}</a>
            <span className="h-people">{partner.people.map(person => person.name).join(', ')}</span>
          </li>)}</ul>
        </div>
      </section>

      <section id="use-cases" className="ai-section h-cases" aria-label="Use cases">
        {useCases.map((item, index) => <article key={item.id} id={item.id} className={`h-case${index % 2 ? ' is-flipped' : ''}${item.id === 'field-check' ? ' is-field-a' : ''}`}>
          <div className="h-case-copy">
            <h2>{item.title}</h2>
            {'body' in item && typeof item.body === 'string' && <p>{item.body}</p>}
            {item.points && <ul>{item.points.map(point => <li key={point}>{point}</li>)}</ul>}
            {item.id === 'field-check' && fieldGallery}
          </div>
          <div className="h-case-visual">
            {item.id === 'field-check' && <figure className="h-field">
              <div className="h-field-photo">
                <img src="/images/step1/glacier.webp" width="1600" height="2133" loading="lazy" alt="Dr. Adrià Nogales Moral from the University of Basel examining a snow algae sample with Ureka on a glacier" />
              </div>
              <div className="h-field-result">
                <img src="/images/step1/snow-algae-sample.webp" width="900" height="1600" loading="lazy" alt="The glacier sample seen through Ureka: round orange snow algae cells among mineral grains, with a 200 µm scale bar" />
              </div>
              <figcaption>Dr. Adrià Nogales Moral, from University of Basel, checking snow algae on a glacier in Valais</figcaption>
            </figure>}

            {item.id === 'count-identify' && <CountingDemo animate={motionEnabled} />}
            {item.id === 'two-magnifications' && <figure className="h-dual">
              <div className="h-dual-main">
                <LazyVideo src="/video/double-shot-demo.mp4" poster="/video/posters/double-shot-demo.jpg" label="Screen recording of the Ureka app: a live overview of an algae sample with a frame marking the close-up camera's field, and the close-up view in the corner, then the two views swapped" play={motionEnabled} />
              </div>
            </figure>}
          </div>
        </article>)}
      </section>

      <CameraPanels />

      <section id="pilot" className="ai-section h-pilot" aria-labelledby="pilot-title">
        <div className="h-pilot-copy">
          <h2 id="pilot-title">What's your microscopy use case?</h2>
          <p className="h-pilot-intro">We are still learning how people work with their samples, in the lab and out in the field. Tell us what you look at, what it is for, and which part takes longest. Your answers decide what we build next.</p>
        </div>
        <PilotForm />
      </section>

      <section id="faq" className="ai-section h-faq" aria-labelledby="faq-title">
        <h2 id="faq-title" className="h-title">FAQ</h2>
        <dl className="h-faq-list">{faqs.map(item => <div key={item.q}><dt>{item.q}</dt><dd>{item.a}</dd></div>)}</dl>
      </section>
    </main>

    <SiteFooter />
  </div>
}
