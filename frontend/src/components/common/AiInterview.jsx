import AiPanel from './AiPanel'
import BulletList from './BulletList'
import Card from './Card'
import SkillBadge from './SkillBadge'
import { useAppData } from '../../hooks/useAppData'
import { generateInterview, mockInterview } from '../../services/api'

const GROUPS = [['technical', 'Technical questions'], ['careerSpecific', 'Career-based questions'], ['hr', 'HR questions']]

function Answer({ item, children }) {
  return (
    <details className="answer">
      <summary>{item.question}</summary>
      <p>{item.sampleAnswer}</p>
      {children}
    </details>
  )
}

export default function AiInterview({ careerId }) {
  const { ai, saveAI } = useAppData()
  const set = ai[`interview:${careerId}`]
  const mocks = ai[`mock:${careerId}`] || []

  return (
    <div className="stack top">
      <div className="grid two">
        <AiPanel title="AI question set" description="Technical, HR and career questions with sample answers." action="Generate interview questions"
          run={async (id) => saveAI(`interview:${careerId}`, await generateInterview(id, careerId))} />
        <AiPanel title="Mock interview" description="Get one fresh question at a time." action="Ask me a mock question"
          run={async (id) => {
            const next = await mockInterview(id, careerId, mocks.map((m) => m.question).slice(0, 20))
            saveAI(`mock:${careerId}`, [next, ...mocks].slice(0, 10))
          }} />
      </div>
      {mocks.length > 0 && (
        <Card title="Mock questions" badge="Gemini">
          {mocks.map((m, i) => <Answer key={`${i}-${m.question}`} item={m}><BulletList title="What the interviewer looks for" items={m.lookingFor} /></Answer>)}
        </Card>
      )}
      {set && (
        <>
          {GROUPS.map(([key, label]) => (
            <Card key={key} title={label} badge="Gemini">
              {set[key].map((item, i) => <Answer key={`${i}-${item.question}`} item={item} />)}
            </Card>
          ))}
          <Card title="Topics to revise"><div className="badges">{set.topics.map((t) => <SkillBadge key={t} name={t} />)}</div></Card>
        </>
      )}
    </div>
  )
}
