import { BookOpen, Check, ExternalLink, GraduationCap, PlayCircle, Wrench } from 'lucide-react'

import VideoPicks from './VideoPicks'

const ICONS = { YouTube: PlayCircle, Documentation: BookOpen, Free: GraduationCap, Tutorial: Wrench }
const KINDS = { revision: 'Revision', practice: 'Extra practice' }
const STATUS = { pending: 'Not started', started: 'In progress', completed: 'Completed', skipped: 'Skipped' }

export default function LessonCard({ lesson, locked, busy, onStatus }) {
  const { status } = lesson

  return (
    <details className={`lesson ${status}`}>
      <summary>
        <span className="lesson-dot">{status === 'completed' && <Check size={13} />}</span>
        <span className="lesson-title">{lesson.title}</span>
        {KINDS[lesson.kind] && <span className="tag tag-accent">{KINDS[lesson.kind]}</span>}
        <small className="muted">{lesson.minutes} min · {STATUS[status]}</small>
      </summary>
      <div className="lesson-body">
        <p>{lesson.objective}</p>
        <p><strong>Difficulty:</strong> {lesson.difficulty}</p>
        <p><strong>You will be able to:</strong> {lesson.outcome}</p>
        <p><strong>Practical exercise:</strong> {lesson.exercise}</p>
        <VideoPicks lessonId={lesson.id} />
        <div className="actions">
          {lesson.resources.map((r) => {
            const Icon = ICONS[r.type]
            return <a key={r.type} className="chip" href={r.url} target="_blank" rel="noopener noreferrer"><Icon size={14} />{r.label}<ExternalLink size={12} /></a>
          })}
        </div>
        <small className="muted">The links above open searches for this topic. Check that a source is reliable before relying on it.</small>
        {!locked && (
          <div className="actions">
            {status === 'pending' && <button className="btn" disabled={busy} onClick={() => onStatus(lesson.id, 'started')}>Start lesson</button>}
            {(status === 'pending' || status === 'started') && <button className="btn btn-primary" disabled={busy} onClick={() => onStatus(lesson.id, 'completed')}>Mark complete</button>}
            {status === 'completed' && <button className="btn" disabled={busy} onClick={() => onStatus(lesson.id, 'pending')}>Reopen</button>}
            {status === 'skipped' && <button className="btn" disabled={busy} onClick={() => onStatus(lesson.id, 'pending')}>Add it back</button>}
          </div>
        )}
      </div>
    </details>
  )
}
