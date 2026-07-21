import axios from 'axios'

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({ baseURL: API_BASE_URL })

// Uploads a car photo and returns the AI diagnosis. Reports real upload
// progress via onUploadProgress; the server-side AI analysis itself is a
// single request/response, so progress after 100% is represented separately.
export function analyzeCarImage(file, onUploadProgress) {
  const formData = new FormData()
  formData.append('image', file)

  return api.post('/api/cars/upload', formData, {
    onUploadProgress: (event) => {
      if (!onUploadProgress || !event.total) return
      onUploadProgress(Math.round((event.loaded * 100) / event.total))
    },
  })
}

export function checkHealth() {
  return api.get('/api/health', { timeout: 4000 })
}
