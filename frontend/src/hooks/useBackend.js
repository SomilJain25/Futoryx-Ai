import { useCallback, useState } from 'react'
import { useAppData } from './useAppData'
import { submitProfile } from '../services/api'

let pending = null // stops two quick actions from creating two server profiles

export function useBackend() {
  const { profile, studentId, setStudentId } = useAppData()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Saves the latest local profile on the server and returns the student id.
  const sync = useCallback(async (next = profile) => {
    if (!next) throw new Error('Create your profile first.')
    pending ||= submitProfile({ ...next, studentId: studentId || undefined }).finally(() => { pending = null })
    const saved = await pending
    setStudentId(saved.studentId)
    return saved.studentId
  }, [profile, studentId, setStudentId])

  const run = useCallback(async (action) => {
    setLoading(true)
    setError('')
    try {
      await action(await sync())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [sync])

  return { sync, run, loading, error }
}
