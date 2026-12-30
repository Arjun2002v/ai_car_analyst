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
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            inputRef.current?.click()
          }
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
        <p className="upload-zone-title">Drop your photo here</p>
        <span className="btn-primary" aria-hidden="true">Choose a photo</span>
        <p className="upload-zone-subtitle">JPG, PNG or WEBP, up to 8 MB</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
      {error && <p className="upload-zone-error" role="alert">{error}</p>}
    </div>
  )
}
