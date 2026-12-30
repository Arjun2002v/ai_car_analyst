export default function ErrorBanner({ message }) {
  return (
    <p className="error-banner" role="alert">
      {message}
    </p>
  )
}
