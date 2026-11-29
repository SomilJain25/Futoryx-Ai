import { CircleCheck, Lock, Play } from 'lucide-react'
import ProgressBar from '../common/ProgressBar'
import LessonCard from './LessonCard'
import CheckpointQuiz from './CheckpointQuiz'
import QuizResult from './QuizResult'

const STATUS = { passed: ['Passed', CircleCheck], active: ['Now playing', Play], locked: ['Locked', Lock] }

export default function ModuleCard({ module, number, result, busy, onStatus, onStartQuiz, onSubmitQuiz }) {
  const [label, Icon] = STATUS[module.status]
  const active = module.lessons.filter((x) => x.status !== 'skipped')
  const done = active.filter((x) => x.status === 'completed').length
  const locked = module.status === 'locked'

  return (
    <article className={`card module ${module.status}`}>
      <div className="card-head">
        <h2><span className="track-number">{number}</span>{module.title}</h2>
        <span className={`tag ${module.status === 'active' ? 'tag-accent' : ''}`}><Icon size={12} /> {label}</span>
      </div>
      <p className="muted">{module.skill} · {module.difficulty} · {module.minutes} min. {module.outcome}</p>
      <ProgressBar value={Math.round((done / active.length) * 100)} label={`${done} of ${active.length} lessons`} />
      {locked && <p className="muted">Pass the previous checkpoint to unlock this module.</p>}
      <div className="lessons">
        {module.lessons.map((lesson) => <LessonCard key={lesson.id} lesson={lesson} locked={locked} busy={busy} onStatus={onStatus} />)}
      </div>
      {result && <QuizResult result={result} />}
      {module.quizReady && (module.quiz
        ? <CheckpointQuiz key={module.quiz.id} quiz={module.quiz} busy={busy} onSubmit={(answers) => onSubmitQuiz(module, answers)} />
        : <button className="btn btn-primary" disabled={busy} onClick={() => onStartQuiz(module.id)}>{module.attempts.length ? 'Retake checkpoint' : 'Take checkpoint quiz'}</button>)}
    </article>
  )
}
