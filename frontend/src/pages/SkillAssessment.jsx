import { useState } from 'react'
import PageHeader from '../components/common/PageHeader'
import ProgressBar from '../components/common/ProgressBar'
import EmptyState from '../components/common/EmptyState'
import AssessmentQuestion from '../components/assessment/AssessmentQuestion'
import AssessmentResults from '../components/assessment/AssessmentResults'
import { CAREERS } from '../data/careers'
import { getQuestions } from '../data/questions'
import { scoreAssessment } from '../utils/assessment'
import AiPanel from '../components/common/AiPanel'
import LoadingState from '../components/common/LoadingState'
import { useAppData } from '../hooks/useAppData'
import { useBackend } from '../hooks/useBackend'
import { evaluateAssessment, generateAssessment } from '../services/api'

export default function SkillAssessment() {
  const { targetCareer, assessments, saveAssessment, notify } = useAppData()
  const [careerId, setCareerId] = useState(targetCareer || CAREERS[0].id)
  const [mode, setMode] = useState('start')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [aiQuiz, setAiQuiz] = useState(null)
  const { run, loading, error } = useBackend()
  const quiz = aiQuiz?.careerId === careerId ? aiQuiz : null
  const questions = quiz?.questions || getQuestions(careerId)
  const item = questions[index]
  const saved = assessments[careerId]
  const answered = Object.keys(answers).length

  const begin = (next = null) => { setAiQuiz(next); setAnswers({}); setIndex(0); setMode('quiz') }
  const finish = (result) => { saveAssessment(careerId, result); setMode('result') }
  const submit = () => {
    if (answered < questions.length) {
      notify(`Answer all questions first (${questions.length - answered} left).`)
      setIndex(questions.findIndex((q) => answers[q.id] === undefined))
      return
    }
    if (!quiz) finish(scoreAssessment(questions, answers))
    else run(async (id) => finish(await evaluateAssessment(id, quiz.assessmentId, answers)))
  }

  return (
    <>
      <PageHeader title="Skill Assessment" description="Short sample quizzes for each career path.">
        <select aria-label="Assessment career" value={careerId} onChange={(e) => { setCareerId(e.target.value); setMode('start') }}>
          {CAREERS.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </PageHeader>

      {mode === 'start' && (
        <>
          <EmptyState title={`Sample quiz: ${getQuestions(careerId).length} questions`} message="One question at a time. You can move back and change answers before submitting.">
            <button className="btn" onClick={() => begin()}>Start sample quiz</button>
          </EmptyState>
          <div className="top">
            <AiPanel key={careerId} title="AI skill assessment" description="Gemini writes 8 questions for this career at your level." action="Generate AI assessment"
              run={async (id) => begin(await generateAssessment(id, careerId))} />
          </div>
          {saved && <div className="top"><h2>Latest saved result</h2><AssessmentResults result={saved} onRetake={() => begin()} /></div>}
        </>
      )}

      {mode === 'quiz' && (
        <div className="card narrow">
          <ProgressBar value={Math.round((answered / questions.length) * 100)} label={`Question ${index + 1} of ${questions.length} · ${answered} answered`} showValue={false} />
          <span className="tag">{quiz ? 'AI-generated quiz' : 'Sample quiz'}</span>
          <AssessmentQuestion item={item} selected={answers[item.id]} onSelect={(i) => setAnswers({ ...answers, [item.id]: i })} />
          <div className="actions between">
            <button className="btn" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous</button>
            <div className="actions">
              {index < questions.length - 1 && <button className="btn" onClick={() => setIndex(index + 1)}>Next</button>}
              {(index === questions.length - 1 || answered === questions.length) && <button className="btn btn-primary" onClick={submit} disabled={loading}>Submit assessment</button>}
            </div>
          </div>
          {loading && <LoadingState label="Scoring your answers…" />}
          {error && <p className="error" role="alert">{error}</p>}
        </div>
      )}

      {mode === 'result' && saved && <AssessmentResults result={saved} questions={questions} answers={answers} onRetake={() => begin()} />}
    </>
  )
}
