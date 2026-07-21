const STACK = ['React', 'Vite', 'Express', 'Multer', 'Ollama', 'gemma3']

export default function Footer() {
  return (
    <footer className="app-footer">
      <div className="tech-stack">
        {STACK.map((tech) => (
          <span key={tech} className="tech-pill">
            {tech}
          </span>
        ))}
      </div>
      <p className="app-footer-note">
        Images run through a self-hosted vision model — nothing is sent to a third-party AI provider.
      </p>
    </footer>
  )
}
