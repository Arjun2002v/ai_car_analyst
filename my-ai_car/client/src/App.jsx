import { useCallback, useEffect, useMemo, useState } from 'react'
import CarFront from './components/CarFront'
import Header from './components/Header'
import HowItWorks from './components/HowItWorks'
import UploadZone from './components/UploadZone'
import ProcessSteps from './components/ProcessSteps'
import AnalyzingPanel from './components/AnalyzingPanel'
import DiagnosisResult from './components/DiagnosisResult'
import ErrorBanner from './components/ErrorBanner'
import Footer from './components/Footer'
import { analyzeCarImage, checkHealth } from './api/carApi'
import './App.css'

const STATUS = {
  IDLE: 'idle',
  READY: 'ready',
  UPLOADING: 'uploading',
  ANALYZING: 'analyzing',
  SUCCESS: 'success',
  ERROR: 'error',
}

function App() {
  const [status, setStatus] = useState(STATUS.IDLE)
  const [file, setFile] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [stepIndex, setStepIndex] = useState(0)
  const [result, setResult] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)
  const [backendStatus, setBackendStatus] = useState('checking')

  // Poll the API health check so the header reflects whether the backend is reachable
  useEffect(() => {
    let cancelled = false

    const poll = async () => {
      try {
        await checkHealth()
        if (!cancelled) setBackendStatus('online')
      } catch {
        if (!cancelled) setBackendStatus('offline')
      }
    }

    poll()
    const id = setInterval(poll, 15000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [])

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleFileSelected = useCallback((selectedFile) => {
    setFile(selectedFile)
    setResult(null)
    setErrorMessage(null)
    setStepIndex(0)
    setStatus(STATUS.READY)
  }, [])

  const handleReset = useCallback(() => {
    setFile(null)
    setResult(null)
    setErrorMessage(null)
    setUploadProgress(0)
    setStepIndex(0)
    setStatus(STATUS.IDLE)
  }, [])

  const handleAnalyze = useCallback(async () => {
    if (!file) return
    setStatus(STATUS.UPLOADING)
    setStepIndex(0)
    setUploadProgress(0)
    setErrorMessage(null)

    try {
      const response = await analyzeCarImage(file, (progress) => {
        setUploadProgress(progress)
        if (progress >= 100) {
          setStatus(STATUS.ANALYZING)
          setStepIndex(1)
        }
      })

      if (!response.data.success) {
        throw new Error(response.data.error || 'Analysis failed')
      }

      setResult(response.data)
      setStepIndex(2)
      setStatus(STATUS.SUCCESS)
    } catch (err) {
      const message =
        err.response?.data?.error ||
        (err.code === 'ERR_NETWORK'
          ? 'Could not reach the backend. Is the server running on port 5000?'
          : 'Something went wrong while analyzing the photo.')
      setErrorMessage(message)
      setStatus(STATUS.ERROR)
    }
  }, [file])

  if (status === STATUS.SUCCESS && result) {
    return (
      <div className="app-shell">
        <div className="masthead">
          <Header backendStatus={backendStatus} />
        </div>
        <main>
          <DiagnosisResult
            diagnosis={result.diagnosis}
            imageUrl={previewUrl || result.file?.url}
            onReset={handleReset}
          />
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="app-shell">
      <main>
        <section className="masthead">
          <Header backendStatus={backendStatus} />

          <div className="hero">
            <h1>Know what&rsquo;s wrong with your car</h1>
            <p>
              Take a photo of the problem. An AI model on your own computer tells you what it
              sees, the likely cause, how to fix it and how urgent it is.
            </p>
          </div>

          <div className={`stage is-${status}`}>
            <CarFront />
            <div className="bay">
              {status !== STATUS.IDLE && (
                <ProcessSteps currentIndex={stepIndex} isError={status === STATUS.ERROR} />
              )}

              {status === STATUS.IDLE && <UploadZone onFileSelected={handleFileSelected} />}

              {status !== STATUS.IDLE && previewUrl && (
                <img src={previewUrl} alt="Your car photo" className="preview-image" />
              )}

              {status === STATUS.READY && (
                <div className="preview-actions">
                  <button type="button" className="btn-primary" onClick={handleAnalyze}>
                    Analyze photo
                  </button>
                  <button type="button" className="btn-secondary" onClick={handleReset}>
                    Choose another photo
                  </button>
                </div>
              )}

              {status === STATUS.UPLOADING && (
                <div>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${uploadProgress}%` }} />
                  </div>
                  <p className="progress-label">Uploading, {uploadProgress}%</p>
                </div>
              )}

              {status === STATUS.ANALYZING && <AnalyzingPanel />}

              {status === STATUS.ERROR && (
                <>
                  <ErrorBanner message={errorMessage} />
                  <div className="preview-actions">
                    <button type="button" className="btn-primary" onClick={handleAnalyze}>
                      Try again
                    </button>
                    <button type="button" className="btn-secondary" onClick={handleReset}>
                      Choose another photo
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>

        <HowItWorks />
      </main>

      <Footer />
    </div>
  )
}

export default App
