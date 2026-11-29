// Single place that talks to the backend. No API keys belong in frontend code.
const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '')

export async function apiRequest(path, { method = 'GET', body, timeout = 130000 } = {}) {
  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeout),
    })
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error('The request took too long. Try again.')
    throw new Error('Could not reach the backend. Check that it is running.')
  }
  if (!response.ok) {
    const detail = (await response.json().catch(() => null))?.detail
    const message = Array.isArray(detail) ? detail.map((d) => `${d.loc.at(-1)}: ${d.msg}`).join('; ') : detail
    throw Object.assign(new Error(message || `Request failed (${response.status}).`), { status: response.status })
  }
  return response.status === 204 ? null : response.json()
}

const post = (path, body) => apiRequest(path, { method: 'POST', body })

export const getHealth = () => apiRequest('/health', { timeout: 5000 })
export const submitProfile = (profile) => post('/api/profile', profile)
export const deleteProfile = (studentId) => apiRequest(`/api/profile/${studentId}`, { method: 'DELETE' })
export const recommendCareers = (studentId) => post('/api/career/recommend', { studentId })
export const generateAssessment = (studentId, careerId) => post('/api/assessment/generate', { studentId, careerId })
export const evaluateAssessment = (studentId, assessmentId, answers) => post('/api/assessment/evaluate', { studentId, assessmentId, answers })
export const analyzeSkillGap = (payload) => post('/api/skills/gap-analysis', payload)
export const generateRoadmap = (payload) => post('/api/roadmap/generate', payload)
export const completeTask = (studentId, taskId, completed) => post('/api/roadmap/task/complete', { studentId, taskId, completed })
export const getProgress = (studentId, careerId) => apiRequest(`/api/progress/${studentId}?careerId=${careerId}`)
export const recommendProjects = (studentId, careerId) => post('/api/projects/recommend', { studentId, careerId })
export const generateInterview = (studentId, careerId) => post('/api/interview/generate', { studentId, careerId })
export const mockInterview = (studentId, careerId, previous) => post('/api/interview/mock', { studentId, careerId, previous })

// SkillPlay
export const generatePlaylist = (payload) => post('/api/skillplay/generate', payload)
export const getPlaylist = (studentId, careerId) => apiRequest(`/api/skillplay/${studentId}?careerId=${careerId}`)
export const setLessonStatus = (studentId, careerId, lessonId, status) => post('/api/skillplay/lesson/complete', { studentId, careerId, lessonId, status })
export const generateCheckpoint = (studentId, careerId, moduleId) => post('/api/skillplay/quiz/generate', { studentId, careerId, moduleId })
export const evaluateCheckpoint = (payload) => post('/api/skillplay/quiz/evaluate', payload)
export const adaptPlaylist = (payload) => post('/api/skillplay/adapt', payload)
export const findVideos = (studentId, careerId, lessonId, language) => post('/api/skillplay/videos', { studentId, careerId, lessonId, language })
