import { useCallback, useEffect, useRef, useState } from 'react'
import { useAppData } from './useAppData'
import { useBackend } from './useBackend'
import { adaptPlaylist, evaluateCheckpoint, generateCheckpoint, generatePlaylist, getPlaylist, setLessonStatus } from '../services/api'
import { toScores } from '../utils/scores'

// Loads one career's playlist from the server and applies every change through the backend.
export function usePlaylist(careerId, missingSkills) {
  const { profile, studentId, assessments, setHours, notify } = useAppData()
  const { run, loading: busy, error } = useBackend()
  const [playlist, setPlaylist] = useState(null)
  const [status, setStatus] = useState(studentId ? 'loading' : 'ready')
  const [loadError, setLoadError] = useState('')
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const adaptedHours = useRef(null)
  const scores = toScores(assessments[careerId])

  useEffect(() => {
    if (!studentId || !careerId) {
      setStatus('ready')
      return undefined
    }
    let current = true
    setStatus('loading')
    getPlaylist(studentId, careerId)
      .then((data) => { if (current) { setPlaylist(data); setStatus('ready') } })
      .catch((e) => {
        if (!current) return
        if (e.status === 404) setStatus('ready')
        else { setLoadError(e.message); setStatus('error') }
      })
    return () => { current = false }
  }, [studentId, careerId, attempt])

  const apply = (response) => {
    setPlaylist(response.playlist)
    if (response.adaptationError) notify(`Saved, but revision lessons are not ready: ${response.adaptationError}`)
  }

  const adapt = (hours) => run(async (id) => {
    apply(await adaptPlaylist({ studentId: id, careerId, hours, assessment: scores }))
    notify('Playlist checked and updated.')
  })

  // Hours edited elsewhere (e.g. in the profile) reschedule the playlist once.
  useEffect(() => {
    if (!playlist || !profile || playlist.hoursPerWeek === profile.hours) return
    const key = `${playlist.id}:${profile.hours}`
    if (adaptedHours.current === key) return
    adaptedHours.current = key
    adapt(profile.hours)
  }, [playlist, profile?.hours]) // eslint-disable-line react-hooks/exhaustive-deps

  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  return {
    playlist, status, loadError, retry, busy, error, result, adapt,
    generate: (hours, weeks, replace = false) => run(async (id) => {
      const data = await generatePlaylist({ studentId: id, careerId, hours, weeks, replace, missingSkills, assessment: scores })
      setHours(data.hoursPerWeek)
      setResult(null)
      setPlaylist(data)
    }),
    changeHours: (hours) => {
      // The profile is the single record of study hours; the effect above then reschedules.
      adaptedHours.current = null
      if (hours === profile.hours) adapt(hours) // retry after a failed update
      else setHours(hours)
    },
    setStatus: (lessonId, next) => run(async (id) => setPlaylist(await setLessonStatus(id, careerId, lessonId, next))),
    startQuiz: (moduleId) => run(async (id) => {
      setResult(null)
      setPlaylist(await generateCheckpoint(id, careerId, moduleId))
    }),
    submitQuiz: (module, answers) => run(async (id) => {
      const response = await evaluateCheckpoint({ studentId: id, careerId, moduleId: module.id, quizId: module.quiz.id, answers })
      setResult({ moduleId: module.id, ...response.result })
      apply(response)
    }),
  }
}
