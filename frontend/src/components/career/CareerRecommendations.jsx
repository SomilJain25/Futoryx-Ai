import BulletList from '../common/BulletList'
import SkillBadge from '../common/SkillBadge'
import { useAppData } from '../../hooks/useAppData'

export default function CareerRecommendations({ items }) {
  const { targetCareer, selectCareer } = useAppData()

  return (
    <>
      <h2 className="section-title">AI career recommendations</h2>
      <div className="grid three">
        {items.map((r) => (
          <article key={r.title} className="card">
            <h2>{r.title}</h2>
            <p className="muted">{r.description}</p>
            <p><strong>Why it suits you: </strong>{r.whySuitable}</p>
            <div className="badges">{[...r.technicalSkills, ...r.softSkills].map((s, i) => <SkillBadge key={`${s}-${i}`} name={s} />)}</div>
            <BulletList title="Entry-level roles" items={r.entryRoles} />
            <BulletList title="Next steps" items={r.nextSteps} />
            {r.careerId && (
              <button className="btn push" disabled={targetCareer === r.careerId} onClick={() => selectCareer(r.careerId)}>
                {targetCareer === r.careerId ? 'Current target' : 'Select as target'}
              </button>
            )}
          </article>
        ))}
      </div>
    </>
  )
}
