import { useEffect, useState } from 'react'

const MESSAGES = [
  'Reading the image…',
  'Scanning for visible damage…',
  'Comparing against common failure patterns…',
  'Consulting the local AI mechanic (gemma3)…',
  'Drafting the diagnosis…',
]

export default function AnalyzingPanel() {
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setMessageIndex((i) => (i + 1) % MESSAGES.length)
    }, 2200)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="analyzing-panel" role="status" aria-live="polite">
      <p className="analyzing-message">{MESSAGES[messageIndex]}</p>
      <p className="analyzing-hint">
        The model runs on your computer, so this can take up to a minute.
      </p>
    </div>
  )
}
