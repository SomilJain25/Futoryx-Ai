import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import ProgressBar from '../common/ProgressBar'

const hoursText = (minutes) => `${Math.round((minutes / 60) * 10) / 10} h`

export default function PlaylistOverview({ playlist, busy, onHours, onRecheck, onRegenerate }) {
  const { progress } = playlist
  const [hours, setHours] = useState(playlist.hoursPerWeek)
  const valid = Number.isInteger(+hours) && +hours >= 1 && +hours <= 80

  return (
    <section className="playlist-hero">
      <div className="ring" style={{ '--value': progress.percent }} role="img" aria-label={`${progress.percent}% complete`}>
        <span>{progress.percent}%</span>
      </div>
      <div className="hero-text">
        <p className="eyebrow">{playlist.careerGoal} playlist · AI-generated</p>
        <h2>{playlist.title}</h2>
        <p>{playlist.summary}</p>
        <ul className="hero-stats">
          <li><strong>{progress.modulesPassed}/{progress.modulesTotal}</strong> modules passed</li>
          <li><strong>{progress.lessonsDone}/{progress.lessonsTotal}</strong> lessons done</li>
          <li><strong>{hoursText(progress.minutesTotal)}</strong> total effort</li>
          <li><strong>{progress.weeksRemaining}</strong> week(s) left</li>
        </ul>
        {progress.weeksRemaining > playlist.preferredWeeks && <p className="hero-note">This is longer than your preferred {playlist.preferredWeeks} weeks. Adding weekly hours would shorten it.</p>}
        <ProgressBar value={progress.percent} />
        <form className="actions" onSubmit={(e) => { e.preventDefault(); if (valid) onHours(+hours) }}>
          <label className="hours">Hours per week <input type="number" min="1" max="80" value={hours} onChange={(e) => setHours(e.target.value)} /></label>
          <button className="btn btn-primary" disabled={busy || !valid || +hours === playlist.hoursPerWeek}>Update schedule</button>
          <button type="button" className="btn" disabled={busy} onClick={onRecheck}><RefreshCw size={15} />Adapt to my latest skills</button>
          <button type="button" className="btn" disabled={busy} onClick={onRegenerate}>New playlist</button>
        </form>
      </div>
    </section>
  )
}
