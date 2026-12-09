import panels from './cameraPanels.json'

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
        <figcaption>Pilot design, rendered.</figcaption>
      </figure>
      {panels.map((camera, i) => <div key={i} className={`h-cam is-${i === 0 ? 'overview' : 'closeup'}`}>
        <h3><span aria-hidden="true">{i + 1}</span>{camera.name}</h3>
        <dl>{camera.specs.map(([label, value], row) => <div key={row}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>)}</dl>
      </div>)}
    </div>
  </section>
}
