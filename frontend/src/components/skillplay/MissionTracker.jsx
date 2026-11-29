import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import Card from '../common/Card'

export default function MissionTracker({ missions, busy, onStatus }) {
  const [showAll, setShowAll] = useState(false)
  const pending = missions.filter((m) => m.status !== 'completed')
  const done = missions.filter((m) => m.status === 'completed')
  const shown = showAll ? pending : pending.slice(0, 3)

  return (
    <div className="stack">
      <p className="muted">Based on 5 study days a week. Day 1 is your next study day.</p>
      {shown.map((m) => (
        <article key={m.id} className={`card mission ${m.locked ? 'locked' : ''}`}>
          <div className="card-head">
            <p className="eyebrow">Day {m.day}{m.days > 1 && `–${m.day + m.days - 1}`} · {m.moduleTitle}</p>
            <span className="tag">{m.locked ? 'Locked' : m.status === 'started' ? 'In progress' : 'Pending'} · {m.minutes} min</span>
          </div>
          <h2>{m.title}</h2>
          <p><strong>Objective:</strong> {m.objective}</p>
          <p><strong>Practical task:</strong> {m.task}</p>
          <div className="actions">
            <a className="chip" href={m.resource.url} target="_blank" rel="noopener noreferrer">{m.resource.label}<ExternalLink size={12} /></a>
            {!m.locked && <button className="btn btn-primary" disabled={busy} onClick={() => onStatus(m.id, 'completed')}>Complete mission</button>}
          </div>
        </article>
      ))}
      {pending.length > 3 && <button className="btn" onClick={() => setShowAll(!showAll)}>{showAll ? 'Show fewer' : `Show all ${pending.length} missions`}</button>}
      {!pending.length && <p>All missions are complete.</p>}
      {done.length > 0 && (
        <Card title={`Completed missions (${done.length})`}>
          <ul className="rows">
            {done.map((m) => (
              <li key={m.id}>
                <span>{m.title}</span>
                <button className="btn" disabled={busy} onClick={() => onStatus(m.id, 'pending')}>Reopen</button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
