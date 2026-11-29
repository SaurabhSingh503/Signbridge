type Props = {
  /** 0 to 1 */
  value: number
  /** Below this the app says "Not sure" */
  threshold?: number
}

const R = 52
const C = 2 * Math.PI * R

export function ConfidenceRing({ value, threshold = 0.75 }: Props) {
  const v = Math.min(1, Math.max(0, value))
  const sure = v >= threshold
  const pct = Math.round(v * 100)

  return (
    <div
      className={`ring ${sure ? '' : 'ring--unsure'}`}
      role="img"
      aria-label={`Model confidence ${pct} percent. ${sure ? 'Confident' : 'Not sure'}`}
    >
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="ring__track" cx="60" cy="60" r={R} fill="none" strokeWidth="8" />
        <circle
          className="ring__bar"
          cx="60"
          cy="60"
          r={R}
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - v)}
        />
      </svg>
      <div className="ring__center" aria-hidden="true">
        <span className="ring__value">{pct}%</span>
        <span className="ring__label">{sure ? 'Confident' : 'Not sure'}</span>
      </div>
    </div>
  )
}