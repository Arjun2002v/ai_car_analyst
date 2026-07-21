const STEPS = [
  { key: 'upload', label: 'Upload Photo' },
  { key: 'analyze', label: 'AI Vision Analysis' },
  { key: 'result', label: 'Diagnosis' },
]

// currentIndex: which step is active right now (0-2)
// isError: marks the active step as failed instead of in-progress
export default function ProcessSteps({ currentIndex, isError }) {
  return (
    <ol className="process-steps">
      {STEPS.map((step, index) => {
        let state = 'pending'
        if (index < currentIndex) state = 'done'
        else if (index === currentIndex) state = isError ? 'error' : 'active'

        return (
          <li key={step.key} className={`process-step is-${state}`}>
            <span className="process-step-dot" aria-hidden="true">
              {state === 'done' ? (
                <svg viewBox="0 0 16 16" width="10" height="10" fill="none">
                  <path
                    d="M3 8.5 6.2 12 13 4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                index + 1
              )}
            </span>
            <span className="process-step-label">{step.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
