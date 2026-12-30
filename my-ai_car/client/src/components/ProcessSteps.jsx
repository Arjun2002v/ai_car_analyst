const STEPS = [
  { key: 'upload', label: 'Photo' },
  { key: 'analyze', label: 'Analysis' },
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
          <li
            key={step.key}
            className={`process-step is-${state}`}
            aria-current={index === currentIndex ? 'step' : undefined}
          >
            <span className="process-step-label">{step.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
