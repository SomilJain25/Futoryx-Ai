import { useState } from 'react'
import { ChevronLeft, ChevronRight, Lightbulb } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import { CAREERS } from '../data/careers'
import { CAREER_QUESTIONS, CATEGORIES, TIPS } from '../data/interview'
import AiInterview from '../components/common/AiInterview'
import { useAppData } from '../hooks/useAppData'

export default function InterviewPrep() {
  const { targetCareer } = useAppData()
  const [careerId, setCareerId] = useState(targetCareer || CAREERS[0].id)
  const [category, setCategory] = useState('career')
  const [index, setIndex] = useState(0)
  const [hint, setHint] = useState(false)
  const [notes, setNotes] = useState({})

  const questions = category === 'career' ? CAREER_QUESTIONS[careerId] : CATEGORIES.find((c) => c.id === category).questions
  const current = questions[index]
  const go = (i) => { setIndex(i); setHint(false) }

  return (
    <>
      <PageHeader title="Interview Preparation" description="Answer out loud or in writing, then check the hint.">
        {(
          <select aria-label="Career" value={careerId} onChange={(e) => { setCareerId(e.target.value); go(0) }}>
            {CAREERS.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        )}
      </PageHeader>
      <div className="badges">
        {CATEGORIES.map((c) => <button key={c.id} className={`chip ${category === c.id ? 'on' : ''}`} aria-pressed={category === c.id} onClick={() => { setCategory(c.id); go(0) }}>{c.label}</button>)}
      </div>
      <div className="grid split top">
        <Card title={`Practice: question ${index + 1} of ${questions.length}`}>
          <p className="prompt">{current.question}</p>
          <textarea rows="6" aria-label="Your practice answer" placeholder="Draft your answer (not saved after you leave this page)" value={notes[current.question] || ''} onChange={(e) => setNotes({ ...notes, [current.question]: e.target.value })} />
          {hint && <p className="banner">{current.hint}</p>}
          <div className="actions between">
            <button className="btn" onClick={() => setHint(!hint)}><Lightbulb size={16} />{hint ? 'Hide hint' : 'Show hint'}</button>
            <div className="actions">
              <button className="btn" disabled={index === 0} onClick={() => go(index - 1)} aria-label="Previous question"><ChevronLeft size={16} /></button>
              <button className="btn" disabled={index === questions.length - 1} onClick={() => go(index + 1)} aria-label="Next question"><ChevronRight size={16} /></button>
            </div>
          </div>
        </Card>
        <div className="stack">
          <Card title="All questions">
            <ol className="question-list">
              {questions.map((q, i) => <li key={q.question}><button className={i === index ? 'on' : ''} onClick={() => go(i)}>{q.question}</button></li>)}
            </ol>
          </Card>
          <Card title="Preparation tips"><ul>{TIPS.map((t) => <li key={t}>{t}</li>)}</ul></Card>
        </div>
      </div>
      <AiInterview key={careerId} careerId={careerId} />
    </>
  )
}
