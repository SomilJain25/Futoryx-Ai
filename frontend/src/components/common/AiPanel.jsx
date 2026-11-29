import { Sparkles } from 'lucide-react'
import LoadingState from './LoadingState'
import { useAppData } from '../../hooks/useAppData'
import { useBackend } from '../../hooks/useBackend'

// Runs one backend AI action. Results are rendered by the page from what the server returned.
export default function AiPanel({ title, description, action, run }) {
  const { profile } = useAppData()
  const { run: execute, loading, error } = useBackend()

  return (
    <section className="card ai-panel">
      <div className="card-head"><h2><Sparkles size={18} /> {title}</h2></div>
      {loading ? <LoadingState label="Gemini is working. This can take a minute…" /> : <p>{description}</p>}
      {error && <p role="alert" className="ai-error">{error}</p>}
      <button className="btn btn-primary" onClick={() => execute(run)} disabled={!profile || loading}>{action}</button>
      {!profile && <small>Create your profile first.</small>}
    </section>
  )
}
