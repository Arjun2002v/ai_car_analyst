// Front half of a generic saloon. The beam starts at its headlight and falls
// on the photo bay; it brightens while the model is working.
export default function CarFront() {
  return (
    <div className="car" aria-hidden="true">
      <div className="beam" />
      <svg viewBox="0 0 640 330" className="car-body">
        <path
          fill="var(--powder)"
          d="M0 40C70 30 150 34 200 62L318 136C410 142 510 156 560 178C592 192 606 212 608 240L610 262C610 274 602 280 590 280H524A78 78 0 0 0 368 280H0Z"
        />
        <path fill="var(--navy)" d="M0 62C66 52 132 56 176 78L262 134H0Z" />
        <path fill="var(--powder)" d="M96 50H112V140H96Z" />
        <path fill="none" stroke="var(--navy)" strokeWidth="3" d="M108 140V270M0 166H330M130 184H166" strokeLinecap="round" />
        <path className="headlight" d="M548 182C574 190 590 202 596 220L560 214C548 210 542 194 548 182Z" />
        <circle cx="446" cy="270" r="60" fill="var(--ink)" />
        <circle cx="446" cy="270" r="34" fill="var(--stone)" />
        <circle cx="446" cy="270" r="9" fill="var(--ink)" />
      </svg>
    </div>
  )
}
