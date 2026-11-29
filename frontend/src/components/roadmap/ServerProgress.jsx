import { useEffect, useState } from 'react'
import Card from '../common/Card'
import ProgressBar from '../common/ProgressBar'
import LoadingState from '../common/LoadingState'
import { useAppData } from '../../hooks/useAppData'
import { getProgress } from '../../services/api'

// Server-side statistics, available once an AI roadmap exists.
export default function ServerProgress() {
  const { roadmap, studentId, targetCareer } = useAppData()
  const [state, setState] = useState({})
  const enabled = Boolean(roadmap?.ai && studentId)

  useEffect(() => {
    if (!enabled) return undefined
    let current = true
    getProgress(studentId, targetCareer)
      .then((data) => current && setState({ data }))
      .catch((error) => current && setState({ error: error.message }))
    return () => { current = false }
  }, [enabled, studentId, targetCareer])

  if (!enabled) return null
  const { data, error } = state

  return (
    <div className="grid">
      <Card title="AI roadmap progress" badge="Saved on server">
        {!data && !error && <LoadingState />}
        {error && <p className="error" role="alert">{error}</p>}
        {data && (
          <>
            <ProgressBar label={`${data.completedCount} completed, ${data.pendingCount} pending`} value={data.completionPercentage} />
            <p>{data.completedHours} of {data.totalHours} learning hours completed</p>
          </>
        )}
      </Card>
    </div>
  )
}
