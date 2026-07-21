import { parseDiagnosis } from '../utils/parseDiagnosis'

const URGENCY_STYLES = {
  LOW: { label: 'Low urgency', className: 'urgency-low' },
  MEDIUM: { label: 'Medium urgency', className: 'urgency-medium' },
  HIGH: { label: 'High urgency', className: 'urgency-high' },
}

export default function DiagnosisResult({ diagnosis, imageUrl, onReset }) {
  const { sections, urgency, raw } = parseDiagnosis(diagnosis)
  const urgencyStyle = urgency ? URGENCY_STYLES[urgency] : null

  return (
    <div className="diagnosis-result">
      <div className="diagnosis-header">
        <div className="diagnosis-photo">
          <img src={imageUrl} alt="Uploaded car issue" />
        </div>
        <div className="diagnosis-summary">
          <h3>AI Diagnosis</h3>
          {urgencyStyle && (
            <span className={`urgency-badge ${urgencyStyle.className}`}>
              {urgencyStyle.label}
            </span>
          )}
          <button type="button" className="btn-secondary" onClick={onReset}>
            Analyze another photo
          </button>
        </div>
      </div>

      {sections.length > 0 ? (
        <div className="diagnosis-sections">
          {sections.map((section) => (
            <div key={section.key} className="diagnosis-card">
              <h4>{section.label}</h4>
              <p>{section.content}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="diagnosis-card">
          <h4>AI Response</h4>
          <p style={{ whiteSpace: 'pre-wrap' }}>{raw}</p>
        </div>
      )}
    </div>
  )
}
