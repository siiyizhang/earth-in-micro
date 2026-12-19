import { useEffect, useRef, useState } from 'react'
import panels from './cameraPanels.json'
import { cameraGalleries, type GalleryImage } from './cameraGallery'

// One image at a time, attached to each camera's spec panel (Siyi, 2026-12-19). Images are listed in cameraGallery.ts.
function CameraShots({ id, title, images }: { id: string; title: string; images: GalleryImage[] }) {
  const track = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => setIndex(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])
  if (!images.length) return null
  const go = (i: number) => {
    const el = track.current
    if (!el) return
    const next = (i + images.length) % images.length
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
  }
  return <figure className={`h-cam-shots is-${id}`} aria-label={title}>
    <ul ref={track} tabIndex={0} aria-label={title}
      onKeyDown={e => { if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1) } }}>
      {images.map((img, i) => <li key={img.src} aria-hidden={i !== index}><img src={img.src} width={img.width} height={img.height} alt={img.alt} loading="lazy" draggable={false} /></li>)}
    </ul>
    {images.length > 1 && <>
      <button type="button" className="h-cam-shots-btn is-prev" aria-label="Previous image" onClick={() => go(index - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
      <button type="button" className="h-cam-shots-btn is-next" aria-label="Next image" onClick={() => go(index + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
      <span className="h-cam-shots-count" aria-live="polite">{index + 1} / {images.length}</span>
    </>}
  </figure>
}


export default function CameraPanels() {
  return <section id="cameras" className="ai-section h-cams" aria-labelledby="cams-title">
    <h2 id="cams-title" className="h-title">Dual cameras</h2>
    <div className="h-cams-stage">
      <figure className="h-cams-figure">
        <img src="/images/product/ureka-device-cutout.webp" srcSet="/images/product/ureka-device-cutout-640.webp 640w, /images/product/ureka-device-cutout.webp 1100w" sizes="(max-width: 1100px) 52vw, 680px" width="1100" height="1211" loading="lazy" alt="The Ureka microscope: an arm holds the overview camera above the sample stage, and the base holds the close-up camera below it" />
        <svg className="h-cams-lines" viewBox="0 0 1600 900" aria-hidden="true">
          <line className="h-cams-axis" x1="684" y1="280" x2="684" y2="424" />
          <polyline className="h-cams-leader" points="1150,120 966,120 768,128" />
          <polyline className="h-cams-leader" points="450,575 523,575 684,424" />
          <circle className="h-cams-dot" cx="768" cy="128" r="7" />
          <circle className="h-cams-dot" cx="684" cy="424" r="7" />
        </svg>
        {/* Numbers on the rendering match the spec panels (Siyi, 2026-12-19). */}
        <span className="h-cams-num is-overview" aria-hidden="true">1</span>
        <span className="h-cams-num is-closeup" aria-hidden="true">2</span>
        <figcaption>Pilot design, rendered.</figcaption>
      </figure>
      {panels.map((camera, i) => <div key={i} className={`h-cam is-${i === 0 ? 'overview' : 'closeup'}`}>
        <CameraShots {...cameraGalleries[i]} />
        <h3><span aria-hidden="true">{i + 1}</span>{camera.name}</h3>
        <dl>{camera.specs.map(([label, value], row) => <div key={row}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>)}</dl>
      </div>)}
    </div>
  </section>
}
