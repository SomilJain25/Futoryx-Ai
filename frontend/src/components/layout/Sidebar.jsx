import { Link, NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import Logo from '../common/Logo'
import { NAV_ITEMS } from './navigation'
import { useAppData } from '../../hooks/useAppData'

export default function Sidebar({ open, onClose }) {
  const { profile, career } = useAppData()

  return (
    <>
      {open && <div className="backdrop" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-head">
          <Link to="/" onClick={onClose}><Logo /></Link>
          <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav aria-label="Main">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className="nav-link" onClick={onClose} title={label}>
              <Icon size={19} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <Link to="/onboarding" className="user" onClick={onClose} title="Your profile">
          <span className="avatar">{profile?.name?.trim()[0]?.toUpperCase() || 'F'}</span>
          <span className="user-text">
            <strong>{profile?.name || 'Guest student'}</strong>
            <small>{profile ? career?.title : 'Create your profile'}</small>
          </span>
        </Link>
      </aside>
    </>
  )
}
