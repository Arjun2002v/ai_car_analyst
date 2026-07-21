const STAGES = [
  {
    title: 'Upload a photo',
    detail: 'React client sends the image to the Express API as multipart form data.',
  },
  {
    title: 'Local vision AI analyzes it',
    detail: 'The server streams the image to a self-hosted gemma3 model through Ollama — no third-party API, no cost per request.',
  },
  {
    title: 'Get a structured diagnosis',
    detail: 'The response is parsed into an observation, likely cause, recommended fix, and urgency rating.',
  },
]

export default function HowItWorks() {
  return (
    <section className="how-it-works" aria-label="How it works">
      <ol className="how-it-works-list">
        {STAGES.map((stage, index) => (
          <li key={stage.title} className="how-it-works-item">
            <span className="how-it-works-index">{index + 1}</span>
            <div>
              <h3>{stage.title}</h3>
              <p>{stage.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
