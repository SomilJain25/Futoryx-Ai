import { useState } from 'react'
import Card from '../common/Card'
import SkillBadge from '../common/SkillBadge'
import LoadingState from '../common/LoadingState'

export default function PlaylistSetup({ profile, missing, assessed, loading, onGenerate }) {
  const [hours, setHours] = useState(profile.hours)
  const [weeks, setWeeks] = useState(profile.timeline)
  const valid = Number.isInteger(+hours) && +hours >= 1 && +hours <= 80 && Number.isInteger(+weeks) && +weeks >= 1 && +weeks <= 104

  const badges = (items, tone, empty) => (items.length
    ? <div className="badges">{items.map((s) => <SkillBadge key={s} name={s} tone={tone} />)}</div>
    : <p className="muted">{empty}</p>)

  return (
    <Card title="Build your playlist" className="narrow">
      <p className="muted">Gemini uses your profile, skill gaps and assessment to order your modules.</p>
      <strong>Current skills</strong>
      {badges(profile.skills, 'good', 'None listed in your profile.')}
      <strong>Skills to build</strong>
      {badges(missing, 'warn', 'No missing skills found.')}
      <p className="muted">Experience: {profile.experience}. {assessed ? 'Your assessment results will be included.' : 'No assessment taken yet for this career.'}</p>
      <form className="setup-form" onSubmit={(e) => { e.preventDefault(); if (valid) onGenerate(+hours, +weeks) }}>
        <label>Hours per week<input type="number" min="1" max="80" value={hours} onChange={(e) => setHours(e.target.value)} /></label>
        <label>Preferred weeks<input type="number" min="1" max="104" value={weeks} onChange={(e) => setWeeks(e.target.value)} /></label>
        <button className="btn btn-primary" disabled={!valid || loading}>Generate my playlist</button>
      </form>
      {loading && <LoadingState label="Gemini is composing your playlist. This can take a minute…" />}
    </Card>
  )
}
