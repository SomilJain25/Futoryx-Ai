import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Bell, Menu, Search } from 'lucide-react'
import { NAV_ITEMS } from './navigation'
import { CAREERS } from '../../data/careers'
import { PROJECTS } from '../../data/projects'
import { useAppData } from '../../hooks/useAppData'

const INDEX = [
  ...NAV_ITEMS.map((n) => ({ label: n.label, type: 'Page', to: n.to })),
  ...CAREERS.map((c) => ({ label: c.title, type: 'Career', to: `/careers?q=${encodeURIComponent(c.title)}` })),
  ...PROJECTS.map((p) => ({ label: p.name, type: 'Project', to: `/projects?q=${encodeURIComponent(p.name)}` })),
]

export default function Topbar({ onMenu }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { profile, roadmap, stats, assessments, targetCareer } = useAppData()
  const [query, setQuery] = useState('')
  const [showNotes, setShowNotes] = useState(false)

  const title = pathname === '/onboarding' ? 'Student Profile' : NAV_ITEMS.find((n) => n.to === pathname)?.label || 'Not found'
  const results = query.trim() ? INDEX.filter((i) => i.label.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6) : []

  const notes = [
    !profile && { text: 'Create your student profile.', to: '/onboarding' },
    targetCareer && !assessments[targetCareer] && { text: 'Take the assessment for your target career.', to: '/assessment' },
    roadmap && stats.milestonesNext[0] && { text: `Next milestone: ${stats.milestonesNext[0].title}.`, to: '/roadmap' },
  ].filter(Boolean)

  const go = (to) => {
    setQuery('')
    setShowNotes(false)
    navigate(to)
  }

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenu} aria-label="Open menu"><Menu size={22} /></button>
      <div className="crumb"><span className="muted">Futoryx /</span> <strong>{title}</strong></div>

      <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); if (results[0]) go(results[0].to) }}>
        <Search size={16} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setQuery('')} placeholder="Search…" aria-label="Search pages, careers and projects" />
        {query.trim() && (
          <ul className="popover">
            {results.map((r) => (
              <li key={r.type + r.label}>
                <button type="button" onClick={() => go(r.to)}>{r.label}<small className="muted">{r.type}</small></button>
              </li>
            ))}
            {!results.length && <li className="popover-empty muted">No matches</li>}
          </ul>
        )}
      </form>

      <div className="notes">
        <button className="icon-btn" onClick={() => setShowNotes((v) => !v)} aria-label={`Notifications (${notes.length})`} aria-expanded={showNotes}>
          <Bell size={20} />
          {notes.length > 0 && <span className="dot" />}
        </button>
        {showNotes && (
          <ul className="popover">
            {notes.map((n) => <li key={n.text}><button onClick={() => go(n.to)}>{n.text}</button></li>)}
            {!notes.length && <li className="popover-empty muted">You are all caught up.</li>}
          </ul>
        )}
      </div>

      <Link to="/onboarding" className="avatar" aria-label="Student profile">{profile?.name?.trim()[0]?.toUpperCase() || 'F'}</Link>
    </header>
  )
}
