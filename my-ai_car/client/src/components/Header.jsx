const REPO_URL = 'https://github.com/Arjun2002v/ai_car_analyst'

export default function Header({ backendStatus }) {
  const statusCopy = {
    checking: 'Checking backend…',
    online: 'Backend connected',
    offline: 'Backend offline',
  }[backendStatus]

  return (
    <header className="app-header">
      <div className="app-header-brand">
        <span className="app-header-logo" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
            <path
              d="M3 13l1.5-4.5A2 2 0 0 1 6.4 7h11.2a2 2 0 0 1 1.9 1.5L21 13m-18 0v5a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-5m-18 0h18"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="7" cy="16" r="0.9" fill="currentColor" />
            <circle cx="17" cy="16" r="0.9" fill="currentColor" />
          </svg>
        </span>
        <div>
          <p className="app-header-title">AI Car Analyst</p>
          <p className="app-header-tagline">Snap a photo, get an instant mechanic-style diagnosis</p>
        </div>
      </div>

      <div className="app-header-actions">
        <span className={`status-pill status-${backendStatus}`}>
          <span className="status-dot" aria-hidden="true" />
          {statusCopy}
        </span>
        <a className="btn-secondary" href={REPO_URL} target="_blank" rel="noreferrer">
          View Source
        </a>
      </div>
    </header>
  )
}
