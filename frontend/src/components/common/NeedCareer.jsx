import { Link } from 'react-router-dom'
import EmptyState from './EmptyState'

export default function NeedCareer({ message }) {
  return (
    <EmptyState title="Choose a target career first" message={message}>
      <div className="actions">
        <Link className="btn btn-primary" to="/onboarding">Create profile</Link>
        <Link className="btn" to="/careers">Explore careers</Link>
      </div>
    </EmptyState>
  )
}
