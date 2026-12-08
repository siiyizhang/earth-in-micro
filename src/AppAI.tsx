import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import EurekaLogo from './components/EurekaLogo'
import AIParticles from './AIParticles'
import PaperParticles from './PaperParticles'
import MicroscopeDevices from './MicroscopeDevices'
import conceptVideo from './assets/microscope-concept.mp4'
import conceptPoster from './assets/microscope-concept.webp'
import './ai.css'
import './home.css'

const EMAIL = 'eureka@eurekamicroscope.com'
const CALL_URL = 'https://calendly.com/eureka-eurekamicroscope/30min'

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M4 12h15m-6-6 6 6-6 6'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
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
  { mode: 0, label: 'Count', caption: 'Each algal cell is found once, counted and marked on its image. Unclear clusters go to your review list.' },
  { mode: 2, label: 'Measure', caption: 'Body length is measured from a suitable pose, well by well. Unclear poses are flagged instead of guessed.' },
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
    <figcaption>{current.caption} <span>Illustration of the analysis, rendered as particles.</span></figcaption>
  </figure>
}

const useCases = [
  {
    id: 'field-check', tag: '01 · In-situ check',
    title: <>Know what you caught <em>before you leave the site.</em></>,
    body: 'Put a drop of your sample under Ureka at the lake, the river or the glacier. Connect your phone and see the live image right away. Check whether the organisms you came for are there, and decide on the spot whether to sample again.',
    points: ['Live view on your phone, no laptop needed', 'Phytoplankton, zooplankton and snow algae', 'Fungi and hyphae'],
  },
  {
    id: 'count-identify', tag: '02 · Counting and identification',
    title: <>Count and identify plankton, <em>with every result you can check.</em></>,
    body: 'Ureka finds each organism, counts it once and suggests what it is. Every mark sits on its source image, so you check the result instead of redoing it. Export counts and sizes as CSV.',
    points: ['Counting chambers, slides and Petri dishes', 'Your own reference images', 'Uncertain objects flagged for review'],
  },
  {
    id: 'two-magnifications', tag: '03 · Small invertebrates',
    title: <>See small invertebrates <em>at two magnifications at once.</em></>,
    body: 'Our pilot partners asked for a closer look at the upper surface of small macroinvertebrates. So we built a dual-camera view: a close-up and an overview, live at the same time. A frame in the overview shows where the close-up is looking. Tap to swap them. It also helps you find small plankton on a whole slide.',
    points: ['Rotifers, Daphnia and nematodes', 'Close-up and overview side by side', 'Swap views with one tap'],
  },
]

const specs = [
  { value: '1.4 μm', label: 'Optical resolution', note: 'Resolves cilia clearly' },
  { value: '3K', label: 'Image resolution', note: 'Ready to share or publish' },
  { value: '150×', label: 'Magnification', note: 'Small to mid-sized plankton and protists' },
  { value: '>10', label: 'Lens elements', note: 'Corrected for distortion and aberration' },
]

const steps = [
  { title: 'Load your sample', text: 'A counting chamber, slide or Petri dish. In the lab or in the field.' },
  { title: 'Ureka scans and marks', text: 'It focuses, captures images and marks every organism it finds.' },
  { title: 'You review what matters', text: 'Check the flagged objects and correct anything with one click.' },
  { title: 'Export and repeat', text: 'Images and a CSV of counts and sizes. Save the method for the next sample.' },
]

const partners = [
  { name: 'Eawag · Swiss Federal Institute of Aquatic Science and Technology', url: 'https://www.eawag.ch/en/', people: [
    { name: 'Dr. Daniel Odermatt', image: '/images/testimonials/odermatt.jpg' },
    { name: 'Dr. Francesco Pomati', image: '/images/design-partners/francesco-pomati.jpg' },
    { name: 'Marta Reyes', image: '/images/design-partners/marta-reyes.jpg' },
  ] },
  { name: 'Zurich University of Applied Sciences', url: 'https://www.zhaw.ch/en/', people: [{ name: 'Dr. Dominik Refardt', image: '/images/design-partners/dominik-refardt.webp' }] },
  { name: 'Biozentrum, University of Basel', url: 'https://www.biozentrum.unibas.ch/', people: [
    { name: 'Dr. Manon Demulder', image: '/images/testimonials/csm_Manon_Demulder_GL_v2_468fc0b100.jpg' },
    { name: 'Dr. Adrià Nogales Moral', image: '/images/design-partners/adria-nogales-moral.jpg' },
  ] },
  { name: 'University of Zurich', url: 'https://www.uzh.ch/en.html', people: [{ name: 'Prof. Thomas Posch', image: '/images/design-partners/thomas-posch.jpeg' }] },
  { name: 'Canton of Bern · Construction and Transport Directorate', url: 'https://www.bvd.be.ch/de/start.html', people: [{ name: 'Stefanie Eyring', image: '/images/design-partners/stefanie-eyring.jpg' }] },
]

const advisors = [
  { name: 'Dr. Francesco Pomati', role: 'Group Leader, Department of Aquatic Ecology, Eawag', image: '/images/design-partners/francesco-pomati.jpg' },
  { name: 'Dr. Urs Ziegler', role: 'Head, Center for Microscopy and Image Analysis, University of Zurich', image: '' },
]

const faqs = [
  { q: 'What does it cost?', a: 'It depends on the number of units and the analysis you need. Tell us about your samples and we will send you a quote. Pilot partners get priority pricing.' },
  { q: 'When can I get one?', a: 'Pilot units ship from summer 2027, to ten labs first.' },
  { q: 'Can I use the software with the microscope I already have?', a: 'The analysis is tuned to Ureka’s optics and calibration. If you want to analyse images from another microscope, tell us which one and we will look at it with you.' },
  { q: 'Who owns my images and results?', a: 'You do. You can export all original images and results at any time.' },
  { q: 'Does it work without internet in the field?', a: 'You can capture and view images on site without a connection. Tell us if offline analysis matters for your work, so we can plan the pilot around it.' },
  { q: 'Can I export the data?', a: 'Yes. Original images, marked images and a CSV of counts and sizes.' },
  { q: 'Which sample holders does it take?', a: 'Slides, counting chambers and Petri dishes. Tell us if you work with well plates.' },
]

function PilotForm() {
  const [status, setStatus] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const get = (key: string) => String(data.get(key) ?? '').trim()
    const body = `Hello Ureka team,\n\nI would like to apply for the 2027 pilot.\n\nName: ${get('name')}\nInstitution: ${get('institution')}\nEmail: ${get('email')}\nSamples I work with: ${get('samples')}\nHours per week spent at the microscope: ${get('hours')}\n\nBest,\n${get('name')}`
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Pilot application: ${get('institution')}`)}&body=${encodeURIComponent(body)}`
    setStatus(`Your email app should open with the application. If it doesn’t, write to ${EMAIL}.`)
  }
  return <form className="h-form" onSubmit={submit}>
    <label><span>Name</span><input name="name" required autoComplete="name" /></label>
    <label><span>Institution or company</span><input name="institution" required autoComplete="organization" /></label>
    <label><span>Email</span><input name="email" type="email" required autoComplete="email" /></label>
    <label><span>What samples do you work with?</span><input name="samples" required placeholder="e.g. lake phytoplankton, Daphnia, soil fungi" /></label>
    <label><span>Hours per week at the microscope</span><input name="hours" inputMode="decimal" placeholder="e.g. 6" /></label>
    <button type="submit" className="ai-button ai-button-primary">Apply for the pilot <Arrow /></button>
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
    const root = document.querySelector('.ai-page')
    if (!root || !motionEnabled) return
    const elements = root.querySelectorAll('.h-reveal')
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) } })
    }, { root, threshold: .08 })
    elements.forEach(element => { element.classList.add('h-reveal-armed'); observer.observe(element) })
    return () => { observer.disconnect(); elements.forEach(element => element.classList.remove('h-reveal-armed', 'is-visible')) }
  }, [motionEnabled])

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [])

  const close = () => setMenuOpen(false)

  return <div className="ai-page h-page" data-motion={motionEnabled ? 'running' : 'paused'}>
    <div className="ai-ambient-layer"><AIParticles variant="ambient" animate={motionEnabled} /></div>
    <div className="h-grain" aria-hidden="true" />
    <Helmet>
      <title>Ureka | Portable AI microscope for aquatic ecology</title>
      <meta name="description" content="See what’s in your sample, right where you take it. A portable AI microscope that identifies and counts plankton in the field and the lab, with every result linked to its image. Pilot units ship summer 2027." />
      <meta name="robots" content="noindex, nofollow" />
      <link rel="canonical" href="https://eurekamicroscope.com/" />
      <meta property="og:title" content="Ureka | See what’s in your sample, right where you take it" />
      <meta property="og:description" content="A portable AI microscope for ecologists. Identify and count plankton on site, faster than by eye, with every result linked to its image." />
      <meta property="og:url" content="https://eurekamicroscope.com/" />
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
      <a href="#pilot" className="ai-nav-cta" onClick={close}>Apply for the pilot <Arrow diagonal /></a>
      <button type="button" className="ai-motion-toggle" aria-label={motionEnabled ? 'Pause animations' : 'Play animations'} aria-pressed={motionEnabled} onClick={() => setMotionEnabled(!motionEnabled)}><span aria-hidden="true">{motionEnabled ? 'Ⅱ' : '▷'}</span></button>
      <button type="button" className="ai-menu-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="ai-navigation" onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button>
    </header>

    <main id="ai-main">
      <section className="ai-section h-hero">
        <div className="h-hero-copy">
          <p className="h-eyebrow"><span className="ai-status-dot" />Portable AI microscope for aquatic ecology</p>
          <h1>See what’s in your sample, <em>right where you take it.</em></h1>
          <p className="h-lede">Identify and count plankton on site, faster than counting by eye. Every result stays linked to its image, so you can check it.</p>
          <div className="h-actions">
            <a href="#pilot" className="ai-button ai-button-primary">Apply for the 2027 pilot <Arrow /></a>
            <a href={CALL_URL} target="_blank" rel="noreferrer" className="ai-text-link">Book a 30-minute call <Arrow diagonal /></a>
          </div>
        </div>
        <figure className="h-hero-visual">
          <video ref={heroVideo} src={conceptVideo} poster={conceptPoster} muted loop playsInline autoPlay={motionEnabled} preload="metadata" aria-label="Rendering of the Ureka microscope with a sample plate lowering onto its stage" />
          <figcaption>The Ureka microscope, pilot design</figcaption>
        </figure>
        <div className="h-hero-trust">
          <span>Developed with researchers at</span>
          <ul>{['Eawag', 'ZHAW', 'University of Basel', 'University of Zurich', 'Canton of Bern'].map(name => <li key={name}>{name}</li>)}</ul>
        </div>
      </section>

      <section id="use-cases" className="ai-section h-cases" aria-labelledby="cases-title">
        <div className="h-section-head h-reveal">
          <p className="h-kicker">Use cases</p>
          <h2 id="cases-title">Built for the samples <em>ecologists actually take.</em></h2>
        </div>

        {useCases.map((item, index) => <article key={item.id} id={item.id} className={`h-case h-reveal${index % 2 ? ' is-flipped' : ''}`}>
          <div className="h-case-copy">
            <p className="h-kicker">{item.tag}</p>
            <h3>{item.title}</h3>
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
                <figcaption>Phytoplankton detected and outlined in a field sample, Ureka prototype</figcaption>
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
              <figcaption>Close-up with the overview in the corner. The frame marks the close-up’s field of view.</figcaption>
            </figure>}
          </div>
        </article>)}
      </section>

      <section id="how-it-works" className="ai-section h-how" aria-labelledby="how-title">
        <div className="h-section-head h-reveal">
          <p className="h-kicker">How it works</p>
          <h2 id="how-title">From sample to results <em>you can check.</em></h2>
        </div>
        <ol className="h-steps h-reveal">{steps.map((step, i) => <li key={step.title}><span>{String(i + 1).padStart(2, '0')}</span><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
        <div className="h-how-grid h-reveal">
          <div className="h-how-video">
            <video controls playsInline preload="none" width="1280" height="720" poster={conceptPoster} src={conceptVideo} aria-label="Ureka microscope product video" />
          </div>
          <dl className="h-specs">{specs.map(spec => <div key={spec.label}><dt>{spec.label}</dt><dd><strong>{spec.value}</strong><span>{spec.note}</span></dd></div>)}</dl>
        </div>
        <div className="h-devices h-reveal">
          <MicroscopeDevices />
          <p>Live view and results on your laptop, tablet or phone.</p>
        </div>
      </section>

      <section id="partners" className="ai-section h-partners" aria-labelledby="partners-title">
        <div className="h-section-head h-reveal">
          <p className="h-kicker">Pilot partners</p>
          <h2 id="partners-title">Shaped with the researchers <em>who will use it.</em></h2>
          <p className="h-section-note">These research groups have signed letters of intent for the 2027 pilot.</p>
        </div>
        <div className="h-partners-grid h-reveal">
          <blockquote className="h-quote">
            <p>“We would sample blindly without it.”</p>
            <footer>Postdoctoral researcher, University of Basel, on checking samples in the field</footer>
          </blockquote>
          <div className="h-testimonials">
            <LazyVideo className="h-testimonial" src="/video/Testimonial Francesco.mp4" poster="/video/posters/testimonial-francesco.jpg" label="Dr. Francesco Pomati, Eawag, talking about Ureka" play={motionEnabled} />
            <LazyVideo className="h-testimonial" src="/video/Testimonial Marta.mp4" poster="/video/posters/testimonial-marta.jpg" label="Marta Reyes, Eawag, talking about Ureka" play={motionEnabled} />
          </div>
        </div>
        <ul className="h-partner-list h-reveal">{partners.map(partner => <li key={partner.name}>
          <a href={partner.url} target="_blank" rel="noreferrer">{partner.name}</a>
          <ul>{partner.people.map(person => <li key={person.name}><img src={person.image} alt="" width="36" height="36" loading="lazy" />{person.name}</li>)}</ul>
        </li>)}</ul>
        <div className="h-advisors h-reveal">
          <p className="h-kicker">Scientific advisors</p>
          <ul>{advisors.map(advisor => <li key={advisor.name}>
            {advisor.image ? <img src={advisor.image} alt="" width="56" height="56" loading="lazy" /> : <span className="h-initials" aria-hidden="true">{advisor.name.split(' ').slice(-2).map(part => part[0]).join('')}</span>}
            <div><strong>{advisor.name}</strong><span>{advisor.role}</span></div>
          </li>)}</ul>
        </div>
      </section>

      <section id="pilot" className="ai-section h-pilot" aria-labelledby="pilot-title">
        <div className="h-pilot-copy h-reveal">
          <p className="h-kicker">2027 pilot program · 10 labs</p>
          <h2 id="pilot-title">Bring your samples. <em>We’ll build the workflow around them.</em></h2>
          <div className="h-pilot-terms">
            <div><h3>You get</h3><ul><li>A pilot unit, shipping from summer 2027</li><li>An analysis workflow we set up with you for your samples</li><li>Priority pricing when you order</li></ul></div>
            <div><h3>We ask for</h3><ul><li>Example images of your samples</li><li>A short feedback call once a month</li></ul></div>
          </div>
          <a href={CALL_URL} target="_blank" rel="noreferrer" className="ai-text-link">Prefer to talk first? Book a 30-minute call <Arrow diagonal /></a>
        </div>
        <div className="h-reveal"><PilotForm /></div>
      </section>

      <section className="ai-section h-banners" aria-label="Other audiences">
        <a className="h-banner" href={`mailto:${EMAIL}?subject=${encodeURIComponent('Fish health microscopy')}`}>
          <span className="h-kicker">Fish farms</span>
          <p>Checking gills, skin or water samples under the microscope? We are working with fish-health experts on faster checks.</p>
          <span className="h-banner-link">Tell us about your workflow <Arrow diagonal /></span>
        </a>
        <Link className="h-banner" to="/leisure">
          <span className="h-kicker">Nature lovers</span>
          <p>Want to explore pond life, moss and snowflakes yourself? There is a Ureka for curious minds too.</p>
          <span className="h-banner-link">Ureka for nature <Arrow diagonal /></span>
        </Link>
      </section>

      <section id="faq" className="ai-section h-faq" aria-labelledby="faq-title">
        <div className="h-section-head">
          <p className="h-kicker">FAQ</p>
          <h2 id="faq-title">Questions <em>labs ask us.</em></h2>
        </div>
        <dl className="h-faq-list">{faqs.map(item => <div key={item.q}><dt>{item.q}</dt><dd>{item.a}</dd></div>)}</dl>
      </section>
    </main>

    <footer className="ai-footer">
      <Link to="/" aria-label="Ureka homepage"><EurekaLogo style={{ height: 24 }} /></Link>
      <span>See what’s in your sample, right where you take it.</span>
      <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      <Link to="/about">About Ureka <Arrow diagonal /></Link>
      <small>© {new Date().getFullYear()} Ureka! GmbH</small>
    </footer>
  </div>
}
