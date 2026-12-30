const REPO_URL = 'https://github.com/Arjun2002v/ai_car_analyst'

export default function Header({ backendStatus }) {
  const statusCopy = {
    checking: 'Checking server',
    online: 'Server connected',
    offline: 'Server offline',
  }[backendStatus]

  return (
    <header className="app-header">
      <div className="app-header-brand">
        <p className="app-header-title">AI Car Analyst</p>
      </div>

      <div className="app-header-actions">
        <span className={`status-pill status-${backendStatus}`}>
          <span className="status-dot" aria-hidden="true" />
          {statusCopy}
        </span>
        <a className="source-link" href={REPO_URL} target="_blank" rel="noreferrer">
          View source
        </a>
      </div>
    </header>
  )
}
