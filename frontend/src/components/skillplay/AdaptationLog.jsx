import Card from '../common/Card'
import { formatDate } from '../../utils/progress'

const LABELS = { created: 'Playlist created', revision: 'Revision', practice: 'Extra practice', unlock: 'Progress', schedule: 'Schedule', skip: 'Skipped lessons', limit: 'Lesson limit' }

export default function AdaptationLog({ items, limit }) {
  return (
    <Card title="Why your playlist changed">
      <ul className="adaptations">
        {items.slice(0, limit).map((a) => (
          <li key={a.id}>
            <strong>{LABELS[a.type]}</strong> <small className="muted">{formatDate(a.at)}</small>
            <p>{a.message}</p>
          </li>
        ))}
      </ul>
    </Card>
  )
}
