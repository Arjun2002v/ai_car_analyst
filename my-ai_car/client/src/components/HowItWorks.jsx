const STAGES = [
  {
    title: 'Take a photo',
    detail: 'A dent, a leak, a warning light, a worn tyre. One clear, close shot is enough.',
  },
  {
    title: 'The model looks',
    detail: 'gemma3 reads the photo through Ollama on your computer. There is no fee per photo.',
  },
  {
    title: 'Read the report',
    detail: 'You get the likely cause, the next step and an urgency rating of low, medium or high.',
  },
]

export default function HowItWorks() {
  return (
    <section className="how" aria-label="How it works">
      <ol className="how-list">
        {STAGES.map((stage) => (
          <li key={stage.title}>
            <h2>{stage.title}</h2>
            <p>{stage.detail}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
