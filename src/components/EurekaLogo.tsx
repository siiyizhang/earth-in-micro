import type { CSSProperties, MouseEventHandler } from "react";

/** Ureka! horizontal logo (viewfinder icon + wordmark), drawn inline from the
 * master SVG so it stays sharp at any size and takes the requested tone.
 */
export default function EurekaLogo({ tone = "white", style, onClick }: {
  tone?: "white" | "black";
  style?: CSSProperties;
  onClick?: MouseEventHandler<SVGSVGElement>;
}) {
  const ink = tone === "white" ? "#fff" : "#000";
  return <svg className="eureka-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 547.39 104.5" height="32" role="img" aria-label="Ureka!" onClick={onClick}
    style={{ display: "block", width: "auto", aspectRatio: "547.39 / 104.5", flexShrink: 0, ...style }}>
    <title>Ureka!</title>
    <g transform="translate(0 0) scale(1.419837) translate(-13.2 -13.2)">
      <path d="M16,28.75V16H28.75M71.25,16H84V28.75M84,71.25V84H71.25M28.75,84H16V71.25" fill="none" stroke={ink} strokeWidth="5.6" strokeLinecap="butt" strokeLinejoin="round" />
    </g>
    <g transform="translate(153.2 2.25) scale(1.162791) translate(1 -15)">
      <path d="M6,16V73.6A20.4,20.4 0 0 0 26.4,94H37.6A20.4,20.4 0 0 0 58,73.6V16M82,100V66.4A20.4,20.4 0 0 1 102.4,46H115M125.5,70H173.5V66.4A20.4,20.4 0 0 0 153.1,46H145.9A20.4,20.4 0 0 0 125.5,66.4V73.6A20.4,20.4 0 0 0 145.9,94H179.5M195.5,16V100M306.5,66.4A20.4,20.4 0 0 0 286.1,46H278.9A20.4,20.4 0 0 0 258.5,66.4V73.6A20.4,20.4 0 0 0 278.9,94H286.1A20.4,20.4 0 0 0 306.5,73.6M306.5,40V100M331,16V77.8" fill="none" stroke={ink} strokeWidth="12" strokeLinecap="butt" strokeLinejoin="round" />
      <path d="M226.68,40L245.5,40L195.5,81.39L195.5,65.81Z" fill={ink} />
      <path d="M232.76,100L247.5,100L216.37,56.32L207.1,64Z" fill={ink} />
      <rect x="325" y="88" width="12" height="12" rx="2.64" fill={ink} />
    </g>
  </svg>;
}
