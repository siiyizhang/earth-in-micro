import { useSyncExternalStore } from 'react'
import { Helmet } from 'react-helmet-async'
import AIParticles from './AIParticles'
import { SiteFooter, SiteHeader } from './SiteChrome'
import './ai.css'
import './home.css'
import './about.css'

const team = [
  {
    name: 'Siyi Zhang', role: 'Co-founder & CEO',
    degree: 'MSc in Environmental Science', school: 'ETH Zürich',
    bio: 'Siyi studied marine plankton at ETH Zürich. Her fascination with the organisms in a drop of water led her from environmental science to building Ureka.',
  },
  {
    name: 'Yu Liu', role: 'Co-founder & CTO',
    degree: 'MSc in Quantum Engineering', school: 'ETH Zürich',
    bio: 'Yu is a fullstack engineer. He wants to put precision instruments in the hands of more people.',
  },
  {
    name: 'Sabrina Williams', role: 'Product Design Engineer', photo: '/images/team/Sabrina.png',
    degree: 'BSc in Mechanical Engineering and Robotics', school: 'Massachusetts Institute of Technology',
    bio: 'Sabrina spent spring 2026 on exchange at ETH Zürich. She designs for the people who use her products and spends her free time in makerspaces, travelling and making art inspired by nature.',
  },
]

const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
function subscribe(update: () => void) {
  motion.addEventListener('change', update)
  return () => motion.removeEventListener('change', update)
}

export default function AppAbout() {
  const reduced = useSyncExternalStore(subscribe, () => motion.matches)
  return <div className="ai-page h-page about-page">
    <Helmet>
      <title>About Ureka | Our team</title>
      <meta name="description" content="Meet the team behind Ureka, a portable microscope for the field and the lab." />
      <link rel="canonical" href="https://eurekamicroscope.com/about" />
    </Helmet>
    <div className="ai-ambient-layer"><AIParticles variant="ambient" animate={!reduced} /></div>
    <SiteHeader about />
    <main id="ai-main">
      <section className="ai-section about-mission" aria-labelledby="mission-heading">
        <img className="about-landscape" src="/images/hero-scenes/lake.webp"
          srcSet="/images/hero-scenes/lake-1280.webp 1280w, /images/hero-scenes/lake.webp 1920w"
          sizes="100vw" fetchPriority="high" alt="" />
        <p>About Ureka</p>
        <h1 id="mission-heading">We empower discoveries by redesigning how humans interact with microscopes.</h1>
      </section>
      <section className="ai-section about-team" aria-labelledby="team-heading">
        <h2 id="team-heading">Meet the team</h2>
        <figure className="about-founders">
          <img src="/images/team/uportunity_fall_26-8062.jpg" width="3000" height="2000"
            alt="Yu Liu on the left and Siyi Zhang on the right" loading="lazy" />
          <figcaption>
            <span>Co-founders Yu Liu and Siyi Zhang</span>
            <a className="h-link" href="https://entrepreneurship.ethz.ch/startups-spinoffs/uportunity-eth-start-up-accelerator/uportunity-start-ups/eureka.html"
              target="_blank" rel="noopener noreferrer">
              ETH Zürich UPortunity <span aria-hidden="true">↗</span>
            </a>
          </figcaption>
        </figure>
        <div className="about-people">
          {team.map(person => <article key={person.name} className={person.photo ? 'about-profile-row' : undefined}>
            {person.photo && <img src={person.photo} alt="" width="92" height="92" loading="lazy" />}
            <h3>{person.name}</h3>
            <p className="about-role">{person.role}</p>
            <p className="about-bio">{person.bio}</p>
            <p className="about-education">{person.degree}{person.photo ? ' · ' : <br />}{person.school}</p>
          </article>)}
        </div>
      </section>
    </main>
    <SiteFooter />
  </div>
}
