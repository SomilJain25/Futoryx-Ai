export default function SkillBadge({ name, tone = 'neutral' }) {
  return <span className={`badge badge-${tone}`}>{name}</span>
}
