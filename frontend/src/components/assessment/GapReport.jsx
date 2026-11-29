import Card from '../common/Card'
import SkillBadge from '../common/SkillBadge'

export default function GapReport({ report }) {
  const notes = (items) => (items.length ? (
    <ul className="rows">
      {items.map((n) => (
        <li key={n.skill}>
          <span><strong>{n.skill}</strong><br />{n.explanation}</span>
          <SkillBadge name={n.priority} tone={n.priority === 'High' ? 'warn' : 'neutral'} />
        </li>
      ))}
    </ul>
  ) : <p className="muted">None.</p>)

  return (
    <div className="stack top">
      <Card title="AI summary" badge="Gemini">
        <p>{report.summary}</p>
        <strong>Existing skills</strong>
        <div className="badges">{report.existing.map((s) => <SkillBadge key={s} name={s} tone="good" />)}</div>
      </Card>
      <div className="grid two">
        <Card title="Missing skills">{notes(report.missing)}</Card>
        <Card title="Skills to improve">{notes(report.improve)}</Card>
      </div>
    </div>
  )
}
