import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import { useAppData } from '../hooks/useAppData'
import { apiBaseUrl, deleteProfile, getHealth } from '../services/api'

export default function Settings() {
  const { data, profile, career, studentId, reset, notify } = useAppData()

  const [status, setStatus] = useState('Checking…')

  useEffect(() => {
    getHealth()
      .then((h) => setStatus(h.aiConfigured ? `Connected. AI model: ${h.model}` : 'Connected, but GEMINI_API_KEY is not set in backend/.env.'))
      .catch((error) => setStatus(error.message))
  }, [])

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'futoryx-data.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  const clear = async () => {
    if (!window.confirm('Delete your profile and all progress from this browser and the server?')) return
    let message = 'All data was deleted.'
    try {
      if (studentId) await deleteProfile(studentId)
    } catch (error) {
      if (error.status !== 404) message = 'Deleted from this browser. The server copy could not be deleted.'
    }
    reset()
    notify(message)
  }

  return (
    <div className="narrow stack">
      <PageHeader title="Settings" />
      <Card title="Student profile">
        <p>{profile ? `${profile.name} · ${career?.title}` : 'No profile yet.'}</p>
        <div className="actions"><Link className="btn btn-primary" to="/onboarding">{profile ? 'Edit profile' : 'Create profile'}</Link></div>
      </Card>
      <Card title="Your data">
        <p className="muted">Stored in this browser, with a copy on your Futoryx backend for AI features.</p>
        <div className="actions">
          <button className="btn" onClick={exportData}>Export data</button>
          <button className="btn btn-danger" onClick={clear}>Delete all data</button>
        </div>
      </Card>
      <Card title="AI backend">
        <p>{status}</p>
        <small className="muted">{apiBaseUrl}</small>
      </Card>
    </div>
  )
}
