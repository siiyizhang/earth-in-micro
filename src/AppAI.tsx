import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import EurekaLogo from './components/EurekaLogo'
import AIParticles from './AIParticles'
import PaperParticles from './PaperParticles'
import MicroscopeDevices from './MicroscopeDevices'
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
  const [near, setNear] = useState(false)
  useEffect(() => {
    const video = ref.current
    if (!video) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNear(true)
      if (!entry.isIntersecting) video.pause()
      else if (play) video.play().catch(() => {})
    }, { rootMargin: '200px' })
    observer.observe(video)
    return () => observer.disconnect()
  }, [play, near])
  useEffect(() => { const video = ref.current; if (video && !play) video.pause() }, [play])
  return <video ref={ref} className={className} src={near ? src : undefined} poster={poster} muted loop playsInline preload="none" aria-label={label} />
}

const counters = [
  { mode: 0, label: 'Count', caption: 'Each algal cell is marked and counted once. Clusters Ureka cannot separate go to your review list.' },
  { mode: 2, label: 'Measure', caption: 'Daphnia body length is measured well by well, from a side view. Poses Ureka cannot measure are flagged.' },
]

function CountingDemo({ animate }: { animate: boolean }) {
  const [index, setIndex] = useState(0)
  const current = counters[index]
  return <figure className="h-demo">
    <div className={`ai-particle-stage ai-particle-mode-${current.mode} h-demo-stage`}>
      <PaperParticles key={current.mode} mode={current.mode} animate={animate} onCycleComplete={() => setIndex(i => (i + 1) % counters.length)} />
    </div>
    <div className="h-demo-tabs" role="group" aria-label="Choose an analysis">
      {counters.map((item, i) => <button type="button" key={item.mode} aria-pressed={i === index} onClick={() => setIndex(i)}>{item.label}</button>)}
    </div>
    <figcaption>{current.caption} <span>Animated illustration of the analysis.</span></figcaption>
  </figure>
}

const useCases = [
  {
    id: 'field-check',
    title: 'Know what you caught before you leave the site',
    body: 'Field samples usually get their first proper look back in the lab. Put a drop under Ureka at the lake shore or on the glacier and look at it on your phone straight away. If the organisms you came for are missing, you can still take another sample.',
    points: ['Live view on your phone, no laptop needed', 'Phytoplankton, zooplankton and snow algae', 'Fungal hyphae and spores'],
  },
  {
    id: 'count-identify',
    title: 'Count and identify plankton, then check every result on its image',
    body: 'Ureka marks each organism it finds on the image, counts it once and suggests a name. Anything it is unsure about goes to a review list, where you confirm or correct it with a click. Because every number points back to an image, you can show exactly what was counted.',
    points: ['Counting chambers, slides and Petri dishes', 'Counts and sizes export as CSV'],
  },
  {
    id: 'two-magnifications',
    title: 'Look at small invertebrates at two magnifications at once',
    body: 'Pilot partners asked to see the upper surface of small macroinvertebrates in more detail, so we added a second camera. You get a close-up and an overview live at the same time, and a frame in the overview marks where the close-up is looking. Tap to swap the two. The overview also makes small plankton easier to find on a whole slide.',
    points: ['Rotifers, Daphnia and nematodes', 'Swap close-up and overview with one tap'],
  },
]

/** The two cameras, as labelled on the product rendering. */
const cameras = [
  { id: 'overview', name: 'Overview camera', where: 'In the arm, looking down on the whole sample', specs: [
    ['Magnification', '4×'],
    ['Lighting', 'Reflected light'],
    ['Image resolution', '3840 × 2160'],
  ] },
  { id: 'closeup', name: 'Close-up camera', where: 'In the base, looking up through the sample', specs: [
    ['Magnification', '10×'],
    ['Lighting', 'Bright field and dark field'],
    ['Image resolution', '2592 × 1944'],
    ['Optical resolution', '1.4 μm'],
  ] },
]

const steps = [
  { title: 'Load the sample', text: 'A counting chamber, slide or Petri dish, in the lab or at the sampling site.' },
  { title: 'Ureka marks what it finds', text: 'It captures the field of view and marks every organism it detects.' },
  { title: 'You check the uncertain ones', text: 'Confirm or correct the objects Ureka flagged.' },
  { title: 'Export the results', text: 'Download the images and a CSV of counts and sizes. Run the same settings on the next sample.' },
]

const partners = [
  { name: 'Eawag, Swiss Federal Institute of Aquatic Science and Technology', url: 'https://www.eawag.ch/en/', people: [
    { name: 'Dr. Daniel Odermatt', image: '/images/testimonials/odermatt.jpg' },
    { name: 'Dr. Francesco Pomati', image: '/images/design-partners/francesco-pomati.jpg' },
    { name: 'Marta Reyes', image: '/images/design-partners/marta-reyes.jpg' },
  ] },
  { name: 'Zurich University of Applied Sciences', url: 'https://www.zhaw.ch/en/', people: [{ name: 'Dr. Dominik Refardt', image: '/images/design-partners/dominik-refardt.webp' }] },
  { name: 'University of Zurich', url: 'https://www.uzh.ch/en.html', people: [{ name: 'Prof. Thomas Posch', image: '/images/design-partners/thomas-posch.jpeg' }] },
  { name: 'Biozentrum, University of Basel', url: 'https://www.biozentrum.unibas.ch/', people: [{ name: 'Dr. Adrià Nogales Moral', image: '/images/design-partners/adria-nogales-moral.jpg' }] },
  { name: 'Gregor Mendel Institute, Austrian Academy of Sciences', url: 'https://www.oeaw.ac.at/gmi/', people: [{ name: 'Dr. Manon Demulder', image: '/images/testimonials/csm_Manon_Demulder_GL_v2_468fc0b100.jpg' }] },
  { name: 'Construction and Transport Directorate, Canton of Bern', url: 'https://www.bvd.be.ch/de/start.html', people: [{ name: 'Stefanie Eyring', image: '/images/design-partners/stefanie-eyring.jpg' }] },
]

const advisors = [
  { name: 'Dr. Francesco Pomati', role: 'Group Leader, Department of Aquatic Ecology, Eawag', image: '/images/design-partners/francesco-pomati.jpg' },
  { name: 'Dr. Urs Ziegler', role: 'Head of Facility, Center for Microscopy and Image Analysis, University of Zurich', image: '/images/advisors/urs-ziegler.jpg' },
]

const faqs = [
  { q: 'What does it cost?', a: 'It depends on how many units you need and which analysis you run. Tell us about your samples and we will send you a quote. Pilot partners get priority pricing.' },
  { q: 'When can I get one?', a: 'Pilot units ship from summer 2027, to ten labs first.' },
  { q: 'Can I use the software with the microscope I already have?', a: 'The analysis is tuned to Ureka’s optics and calibration. If you want to analyse images from another microscope, tell us which one and we will look at it with you.' },
  { q: 'Who owns my images and results?', a: 'You do. You can export all original images and results at any time.' },
  { q: 'Does it work without internet in the field?', a: 'You can capture and view images on site without a connection. If you also need the analysis offline, tell us and we will plan the pilot around it.' },
  { q: 'Which sample holders does it take?', a: 'Slides, counting chambers and Petri dishes. Tell us if you work with well plates.' },
]

const SITE = 'https://eurekamicroscope.com'
const SHARE_IMAGE = `${SITE}/brand/ureka-og-dual-camera.jpg`
const PAGE_TITLE = 'Portable AI microscope for plankton counting | Ureka'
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

function PilotForm() {
  const [status, setStatus] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const get = (key: string) => String(data.get(key) ?? '').trim()
    const body = `Hello Ureka team,\n\nI would like to apply for a 2027 pilot unit.\n\nName: ${get('name')}\nInstitution: ${get('institution')}\nEmail: ${get('email')}\nSamples I work with: ${get('samples')}\nHours per week at the microscope: ${get('hours')}\n\nBest,\n${get('name')}`
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Pilot application: ${get('institution')}`)}&body=${encodeURIComponent(body)}`
    setStatus(`Your email app should open with the application filled in. If it doesn’t, write to ${EMAIL}.`)
  }
  return <form className="h-form" onSubmit={submit}>
    <label><span>Name</span><input name="name" required autoComplete="name" /></label>
    <label><span>Institution or company</span><input name="institution" required autoComplete="organization" /></label>
    <label><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
    <label><span>What samples do you work with?</span><input name="samples" required placeholder="Lake phytoplankton, Daphnia, soil fungi…" /></label>
    <label><span>Hours per week at the microscope</span><input name="hours" inputMode="decimal" placeholder="6" /></label>
    <button type="submit" className="ai-button ai-button-primary">Apply for a pilot unit</button>
    <p className="h-form-status" role="status">{status}</p>
  </form>
}

export default function AppAI() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [motionEnabled, setMotionEnabled] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const heroVideo = useRef<HTMLVideoElement>(null)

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

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [])

  const close = () => setMenuOpen(false)

  return <div className="ai-page h-page" data-motion={motionEnabled ? 'running' : 'paused'}>
    <div className="ai-ambient-layer"><AIParticles variant="ambient" animate={motionEnabled} /></div>
    <Helmet>
      <title>{PAGE_TITLE}</title>
      <meta name="description" content={PAGE_DESCRIPTION} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <link rel="canonical" href={`${SITE}/`} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Ureka" />
      <meta property="og:title" content="See what’s in your sample, right where you take it | Ureka" />
      <meta property="og:description" content={PAGE_DESCRIPTION} />
      <meta property="og:url" content={`${SITE}/`} />
      <meta property="og:image" content={SHARE_IMAGE} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="The Ureka portable microscope with its camera arm above the sample stage" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="See what’s in your sample, right where you take it | Ureka" />
      <meta name="twitter:description" content={PAGE_DESCRIPTION} />
      <meta name="twitter:image" content={SHARE_IMAGE} />
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Helmet>
    <a className="ai-skip-link" href="#ai-main">Skip to content</a>

    <header className="ai-header">
      <Link to="/" className="ai-brand" aria-label="Ureka home"><EurekaLogo style={{ height: 27 }} /></Link>
      <nav className={menuOpen ? 'ai-nav is-open' : 'ai-nav'} id="ai-navigation" aria-label="Main navigation">
        <a href="#use-cases" onClick={close}>Use cases</a>
        <a href="#how-it-works" onClick={close}>How it works</a>
        <a href="#partners" onClick={close}>Partners</a>
        <a href="#faq" onClick={close}>FAQ</a>
      </nav>
      <a href="#pilot" className="ai-nav-cta" onClick={close}>Apply for the pilot</a>
      <button type="button" className="ai-motion-toggle" aria-label={motionEnabled ? 'Pause animations' : 'Play animations'} aria-pressed={motionEnabled} onClick={() => setMotionEnabled(!motionEnabled)}><span aria-hidden="true">{motionEnabled ? 'Ⅱ' : '▷'}</span></button>
      <button type="button" className="ai-menu-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="ai-navigation" onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
    </header>

    <main id="ai-main">
      <section className="ai-section h-hero">
        <div className="h-hero-copy">
          <a href="#pilot" className="h-hero-badge"><span aria-hidden="true" />Pilot units ship from summer 2027<b>Apply</b></a>
          <h1>See what’s in your sample, right where you take it.</h1>
          <p className="h-lede">Faster detection, identification and counting, powered by AI.</p>
          <div className="h-actions">
            <a href="#pilot" className="ai-button ai-button-primary">Apply for the 2027 pilot</a>
            <a href={CALL_URL} target="_blank" rel="noreferrer" className="h-link">Book a 30-minute call <External /></a>
          </div>
        </div>
        <div className="h-hero-stage">
          <figure className="h-hero-device">
            <img src="/images/product/ureka-softmatte-cutout.webp" srcSet="/images/product/ureka-softmatte-cutout-640.webp 640w, /images/product/ureka-softmatte-cutout.webp 1100w" sizes="(max-width: 700px) 70vw, 460px" width="1100" height="1222" fetchPriority="high" alt="The Ureka portable microscope in matte black, with the overview camera in the arm above the sample stage" />
            <figcaption>Pilot design, rendered</figcaption>
          </figure>
          <figure className="h-hero-phone">
            <video ref={heroVideo} src="/video/phone video.mp4" poster="/video/posters/phone-live-view.jpg" muted loop playsInline autoPlay={motionEnabled} preload="metadata" aria-label="The Ureka phone app showing a live view of a Vorticella colony in a water sample" />
            <figcaption>Live view in the Ureka app, recorded on the prototype</figcaption>
          </figure>
        </div>
        <p className="h-hero-trust">Developed with researchers at <span>Eawag (Swiss Federal Institute of Aquatic Science and Technology)</span>, <span>Zurich University of Applied Sciences (ZHAW)</span>, <span>the University of Zurich</span>, <span>the University of Basel</span>, <span>the Austrian Academy of Sciences</span> and <span>the Canton of Bern</span>.</p>
      </section>

      <section id="use-cases" className="ai-section h-cases" aria-label="Use cases">
        {useCases.map((item, index) => <article key={item.id} id={item.id} className={`h-case${index % 2 ? ' is-flipped' : ''}`}>
          <div className="h-case-copy">
            <h2>{item.title}</h2>
            <p>{item.body}</p>
            <ul>{item.points.map(point => <li key={point}>{point}</li>)}</ul>
          </div>
          <div className="h-case-visual">
            {index === 0 && <div className="h-field">
              <figure className="h-field-photo">
                <img src="/images/step1/glacier.webp" width="1600" height="2133" loading="lazy" alt="Dr. Adrià Nogales Moral from the University of Basel examining a snow algae sample with Ureka on a glacier" />
                <span className="h-phone-chip"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5" stroke="currentColor" strokeWidth="1.5"/><path d="M11 18.5h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>Live view on your phone</span>
                <figcaption>Dr. Adrià Nogales Moral, University of Basel, checking snow algae on a glacier in Valais</figcaption>
              </figure>
              <figure className="h-field-result">
                <img src="/images/ai-research/phytoplankton-classification.webp" width="1600" height="594" loading="lazy" alt="Two microscope fields of a phytoplankton sample with each organism outlined by a coloured detection box" />
                <figcaption>Phytoplankton outlined by the Ureka prototype in a field sample</figcaption>
              </figure>
            </div>}
            {index === 1 && <CountingDemo animate={motionEnabled} />}
            {index === 2 && <figure className="h-dual">
              {/* Stand-in until the dual-camera recording is supplied. */}
              <div className="h-dual-main">
                <LazyVideo src="/images/hero gallery/asplanchna rotifer.mp4" poster="/images/hero gallery/thumbs/asplanchna rotifer.jpg" label="Close-up view of a rotifer" play={motionEnabled} />
                <div className="h-dual-inset">
                  <LazyVideo src="/images/hero gallery/asplanchna rotifer.mp4" poster="/images/hero gallery/thumbs/asplanchna rotifer.jpg" label="Overview of the same field" play={motionEnabled} />
                  <span className="h-dual-frame" aria-hidden="true" />
                </div>
              </div>
              <figcaption>The overview sits in the corner. Its frame marks the close-up’s field of view.</figcaption>
            </figure>}
          </div>
        </article>)}
      </section>

      <section id="how-it-works" className="ai-section h-how" aria-labelledby="how-title">
        <h2 id="how-title" className="h-title">Four steps from a drop of water to a spreadsheet</h2>
        <ol className="h-steps">{steps.map((step, i) => <li key={step.title}><span>{i + 1}</span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>

      <section id="cameras" className="ai-section h-cams" aria-labelledby="cams-title">
        <div className="h-cams-head">
          <h2 id="cams-title" className="h-title">An overview and a <span className="h-nowrap">close-up</span> of the same spot</h2>
          <p>Ureka has two cameras on one optical axis. The overview camera in the arm looks down on the whole sample, and the close-up camera in the base looks up through it. Each has its own magnification, lighting and sensor, and you see both live.</p>
        </div>
        <figure className="h-cams-figure">
          <div className="h-cams-stage">
            <img src="/images/product/ureka-dual-camera.webp" srcSet="/images/product/ureka-dual-camera-1200.webp 1200w, /images/product/ureka-dual-camera.webp 2400w" sizes="(max-width: 900px) 100vw, 1300px" width="2400" height="1350" loading="lazy" alt="The Ureka microscope: an arm holds the overview camera above the sample stage, and the base holds the close-up camera below it" />
            <svg className="h-cams-lines" viewBox="0 0 1600 900" aria-hidden="true">
              <line className="h-cams-axis" x1="699" y1="318" x2="699" y2="545" />
              <polyline className="h-cams-leader" points="1150,120 980,120 793,166" />
              <polyline className="h-cams-leader" points="450,575 610,575 699,545" />
              <circle className="h-cams-dot" cx="793" cy="166" r="7" />
              <circle className="h-cams-dot" cx="699" cy="545" r="7" />
              <g className="h-cams-marker"><circle cx="830" cy="125" r="26" /><text x="830" y="134">1</text></g>
              <g className="h-cams-marker"><circle cx="740" cy="590" r="26" /><text x="740" y="599">2</text></g>
            </svg>
            {cameras.map((camera, i) => <div key={camera.id} className={`h-cam is-${camera.id}`}>
              <h3><span aria-hidden="true">{i + 1}</span>{camera.name}</h3>
              <p>{camera.where}</p>
              <dl>{camera.specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            </div>)}
          </div>
          <figcaption>Pilot design, rendered. The dashed line is the optical axis both cameras share.</figcaption>
        </figure>
        <div className="h-devices">
          <MicroscopeDevices />
          <p>Both views stream live to your laptop, tablet or phone.</p>
        </div>
      </section>

      <section id="partners" className="ai-section h-partners" aria-labelledby="partners-title">
        <h2 id="partners-title" className="h-title">The researchers we are building Ureka with</h2>
        <div className="h-partners-grid">
          <blockquote className="h-quote">
            <p>“We would sample blindly without it.”</p>
            <footer>Dr. Manon Demulder and Dr. Adrià Nogales Moral, on checking glacier algae samples in the field</footer>
          </blockquote>
          <div className="h-testimonials">
            <LazyVideo className="h-testimonial" src="/video/Testimonial Francesco.mp4" poster="/video/posters/testimonial-francesco.jpg" label="Dr. Francesco Pomati, Eawag, talking about Ureka" play={motionEnabled} />
            <LazyVideo className="h-testimonial" src="/video/Testimonial Marta.mp4" poster="/video/posters/testimonial-marta.jpg" label="Marta Reyes, Eawag, talking about Ureka" play={motionEnabled} />
          </div>
        </div>
        <ul className="h-partner-list">{partners.map(partner => <li key={partner.name}>
          <a href={partner.url} target="_blank" rel="noreferrer">{partner.name}</a>
          <ul>{partner.people.map(person => <li key={person.name}><img src={person.image} alt="" width="36" height="36" loading="lazy" />{person.name}</li>)}</ul>
        </li>)}</ul>
        <div className="h-advisors">
          <h3>Scientific advisors</h3>
          <ul>{advisors.map(advisor => <li key={advisor.name}>
            {advisor.image ? <img src={advisor.image} alt="" width="56" height="56" loading="lazy" /> : <span className="h-initials" aria-hidden="true">{advisor.name.split(' ').slice(-2).map(part => part[0]).join('')}</span>}
            <div><strong>{advisor.name}</strong><span>{advisor.role}</span></div>
          </li>)}</ul>
        </div>
      </section>

      <section id="pilot" className="ai-section h-pilot" aria-labelledby="pilot-title">
        <div className="h-pilot-copy">
          <h2 id="pilot-title">Ten labs get a pilot unit in summer 2027</h2>
          <p className="h-pilot-intro">Bring your samples and we will set up the analysis around them with you.</p>
          <div className="h-pilot-terms">
            <div><h3>You get</h3><ul><li>A pilot unit, shipping from summer 2027</li><li>An analysis set up with you for your samples</li><li>Priority pricing when you order</li></ul></div>
            <div><h3>We ask for</h3><ul><li>Example images of your samples</li><li>A short feedback call once a month</li></ul></div>
          </div>
          <a href={CALL_URL} target="_blank" rel="noreferrer" className="h-link">Prefer to talk first? Book a 30-minute call <External /></a>
        </div>
        <PilotForm />
      </section>

      <section className="ai-section h-banners" aria-label="Other uses">
        <a className="h-banner" href={`mailto:${EMAIL}?subject=${encodeURIComponent('Fish health microscopy')}`}>
          <strong>Fish farms</strong>
          <p>Checking gills, skin or water samples under the microscope? We are working with fish-health experts on faster checks.</p>
          <span className="h-banner-link">Tell us about your workflow</span>
        </a>
        <Link className="h-banner" to="/leisure">
          <strong>Nature lovers</strong>
          <p>Ureka also comes in a version for exploring pond life, moss and snowflakes at home.</p>
          <span className="h-banner-link">Ureka for nature</span>
        </Link>
      </section>

      <section id="faq" className="ai-section h-faq" aria-labelledby="faq-title">
        <h2 id="faq-title" className="h-title">Before you apply</h2>
        <dl className="h-faq-list">{faqs.map(item => <div key={item.q}><dt>{item.q}</dt><dd>{item.a}</dd></div>)}</dl>
      </section>
    </main>

    <footer className="ai-footer">
      <Link to="/" aria-label="Ureka homepage"><EurekaLogo style={{ height: 24 }} /></Link>
      <span>See what’s in your sample, right where you take it.</span>
      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      <Link to="/about">About Ureka</Link>
      <small>© {new Date().getFullYear()} Ureka! GmbH</small>
    </footer>
  </div>
}
