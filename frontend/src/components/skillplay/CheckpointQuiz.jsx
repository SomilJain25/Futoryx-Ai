import { useState } from 'react'
import AssessmentQuestion from '../assessment/AssessmentQuestion'
import ProgressBar from '../common/ProgressBar'

export default function CheckpointQuiz({ quiz, busy, onSubmit }) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const item = quiz.questions[index]
  const answered = Object.keys(answers).length
  const last = index === quiz.questions.length - 1

  return (
    <div className="checkpoint">
      <ProgressBar value={Math.round((answered / quiz.questions.length) * 100)} label={`Checkpoint question ${index + 1} of ${quiz.questions.length}`} showValue={false} />
      <AssessmentQuestion item={item} selected={answers[item.id]} onSelect={(i) => setAnswers({ ...answers, [item.id]: i })} />
      <div className="actions between">
        <button className="btn" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</button>
        <div className="actions">
          {!last && <button className="btn" onClick={() => setIndex(index + 1)}>Next</button>}
          {(last || answered === quiz.questions.length) && (
            <button className="btn btn-primary" disabled={busy || answered < quiz.questions.length} onClick={() => onSubmit(answers)}>Submit checkpoint</button>
          )}
        </div>
      </div>
    </div>
  )
}
