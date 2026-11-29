import { Check } from 'lucide-react'
import SkillBadge from '../common/SkillBadge'

export default function CareerCard({ career, selected, expanded, onExplore, onSelect }) {
  return (
    <article className={`card career ${selected ? 'selected' : ''}`}>
      <p className="eyebrow">{career.category}</p>
      <h2>{career.title}</h2>
      <p className="muted">{career.description}</p>
      <div className="badges">
        {career.skills.slice(0, 4).map((s) => <SkillBadge key={s.name} name={s.name} />)}
        {career.skills.length > 4 && <SkillBadge name={`+${career.skills.length - 4}`} />}
      </div>
      <div className="actions push">
        <button className="btn" onClick={onExplore} aria-expanded={expanded}>{expanded ? 'Hide details' : 'Explore career'}</button>
        <button className="btn btn-primary" onClick={onSelect} disabled={selected}>
          {selected ? <><Check size={16} />Target career</> : 'Select as target'}
        </button>
      </div>
      {expanded && (
        <ul className="rows">
          {career.skills.map((s) => (
            <li key={s.name}><span>{s.name}</span><small className="muted">{['', 'Beginner', 'Intermediate', 'Advanced'][s.level]}</small></li>
          ))}
        </ul>
      )}
    </article>
  )
}
