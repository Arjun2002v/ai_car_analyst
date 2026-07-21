import { useCallback, useRef, useState } from 'react'

const MAX_FILE_SIZE = 8 * 1024 * 1024 // must match the server's multer limit

function validate(file) {
  if (!file.type.startsWith('image/')) {
    return 'Please choose an image file (JPG, PNG, or WEBP).'
  }
  if (file.size > MAX_FILE_SIZE) {
    return 'That image is larger than 8MB. Try a smaller photo.'
  }
  return null
}

export default function UploadZone({ onFileSelected }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState(null)

  const handleFiles = useCallback(
    (fileList) => {
      const file = fileList?.[0]
      if (!file) return

      const validationError = validate(file)
      if (validationError) {
        setError(validationError)
        return
      }
      setError(null)
      onFileSelected(file)
    },
    [onFileSelected],
  )

  return (
    <div className="upload-zone-wrapper">
      <div
        className={`upload-zone${isDragging ? ' is-dragging' : ''}`}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
      >
        <svg className="upload-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 16V4m0 0-4 4m4-4 4 4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="upload-zone-title">Drag &amp; drop a photo of the issue</p>
        <p className="upload-zone-subtitle">or click to browse — JPG, PNG, WEBP up to 8MB</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {error && <p className="upload-zone-error">{error}</p>}
    </div>
  )
}
