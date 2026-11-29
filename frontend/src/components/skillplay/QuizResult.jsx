import { Check, X } from 'lucide-react'

export default function QuizResult({ result }) {
  return (
    <div className={`quiz-result ${result.passed ? 'pass' : 'fail'}`} role="status">
      <h3>{result.passed ? 'Checkpoint passed' : 'Not passed yet'}: {result.correct}/{result.total} ({result.percent}%)</h3>
      <p>{result.recommendation}</p>
      {result.missed.length > 0 && <p><strong>Concepts to revisit:</strong> {result.missed.join(', ')}</p>}
      <details>
        <summary>Review answers</summary>
        <ol className="review">
          {result.review.map((q) => {
            const ok = q.selected === q.answer
            return (
              <li key={q.id}>
                <strong>{q.question}</strong>
                <p className={ok ? 'good' : 'bad'}>{ok ? <Check size={15} /> : <X size={15} />} Your answer: {q.options[q.selected]}</p>
                {!ok && <p className="good">Correct answer: {q.options[q.answer]}</p>}
                <p className="muted">{q.explanation}</p>
              </li>
            )
          })}
        </ol>
      </details>
    </div>
  )
}
