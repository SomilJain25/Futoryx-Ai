import { Link } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import Card from '../common/Card'
import ProgressBar from '../common/ProgressBar'
import SkillBadge from '../common/SkillBadge'

export default function AssessmentResults({ result, questions, answers, onRetake }) {
  const list = (items, tone) => (items.length
    ? <div className="badges">{items.map((x) => <SkillBadge key={x} name={x} tone={tone} />)}</div>
    : <p className="muted">None in this attempt.</p>)

  // AI quizzes carry their own review; the sample quiz is reviewed from local answers.
  const review = result.review || (answers && questions.map((q) => ({ ...q, selected: answers[q.id] })))

  return (
    <div className="stack">
      <Card title="Your result">
        <div className="stat-value">{result.correct} / {result.total} <small className="muted">({result.percent}%)</small></div>
        {result.skills.map((s) => <ProgressBar key={s.skill} label={s.skill} value={s.percent} />)}
        {result.summary && <p>{result.summary}</p>}
        <p className="muted">A short quiz gives a rough signal, not a full evaluation.</p>
        <div className="actions">
          <button className="btn" onClick={onRetake}>Retake</button>
          <Link className="btn btn-primary" to="/skill-gap">View skill gap</Link>
        </div>
      </Card>
      <div className="grid two">
        <Card title="Areas of strength">{list(result.strengths, 'good')}</Card>
        <Card title="Needs improvement">{list(result.improvements, 'warn')}</Card>
      </div>
      <Card title="Suggested next topics">{list(result.nextTopics, 'neutral')}</Card>
      {review && (
        <Card title="Answer review">
          <ol className="review">
            {review.map((q) => {
              const ok = q.selected === q.answer
              return (
                <li key={q.id}>
                  <strong>{q.question}</strong>
                  <p className={ok ? 'good' : 'bad'}>{ok ? <Check size={15} /> : <X size={15} />} Your answer: {q.options[q.selected] ?? 'Not answered'}</p>
                  {!ok && <p className="good">Correct answer: {q.options[q.answer]}</p>}
                  {q.explanation && <p className="muted">{q.explanation}</p>}
                </li>
              )
            })}
          </ol>
        </Card>
      )}
    </div>
  )
}
