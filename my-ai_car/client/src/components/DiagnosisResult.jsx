import { useEffect, useRef } from 'react'
import { parseDiagnosis } from '../utils/parseDiagnosis'

const URGENCY = {
  LOW: { label: 'Low urgency', className: 'urgency-low' },
  MEDIUM: { label: 'Medium urgency', className: 'urgency-medium' },
  HIGH: { label: 'High urgency', className: 'urgency-high' },
}

export default function DiagnosisResult({ diagnosis, imageUrl, onReset }) {
  const { sections, urgency, raw } = parseDiagnosis(diagnosis)
  const level = urgency ? URGENCY[urgency] : null
  const headingRef = useRef(null)

  // The report replaces the upload view, so move the reader to its start.
  useEffect(() => {
    window.scrollTo(0, 0)
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <article className="report">
      <header className={`report-head ${level?.className ?? ''}`}>
        <img src={imageUrl} alt="Your car photo" />
        <div className="report-title">
          <h1 ref={headingRef} tabIndex={-1}>
            {level ? level.label : 'Your diagnosis'}
          </h1>
          <button type="button" className="btn-dark" onClick={onReset}>
            Analyze another photo
          </button>
        </div>
      </header>

      {sections.length > 0 ? (
        <dl className="report-body">
          {sections.map((section) => (
            <div key={section.key} className="report-row">
              <dt>{section.label}</dt>
              <dd>{section.content}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="report-raw">{raw}</p>
      )}
    </article>
  )
}
