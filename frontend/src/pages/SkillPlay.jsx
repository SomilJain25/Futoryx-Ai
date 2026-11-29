import { useState } from 'react'
import PageHeader from '../components/common/PageHeader'
import LoadingState from '../components/common/LoadingState'
import EmptyState from '../components/common/EmptyState'
import NeedCareer from '../components/common/NeedCareer'
import PlaylistSetup from '../components/skillplay/PlaylistSetup'
import PlaylistOverview from '../components/skillplay/PlaylistOverview'
import ModuleCard from '../components/skillplay/ModuleCard'
import MissionTracker from '../components/skillplay/MissionTracker'
import WeeklySchedule from '../components/skillplay/WeeklySchedule'
import AdaptationLog from '../components/skillplay/AdaptationLog'
import { useAppData } from '../hooks/useAppData'
import { usePlaylist } from '../hooks/usePlaylist'
import { analyseGap } from '../utils/skillGap'

const TABS = ['Playlist', 'Daily missions', 'Weekly schedule', 'Adaptations']

function Player({ profile, career }) {
  const { assessments, ai, stats } = useAppData()
  const report = ai[`gap:${career.id}`]
  const missing = report
    ? report.missing.map((m) => m.skill)
    : analyseGap(career, { skills: profile.skills, experience: profile.experience, assessment: assessments[career.id], completedSkills: stats.milestonesDone.map((m) => m.skill) }).missing.map((r) => r.name)
  const sp = usePlaylist(career.id, missing)
  const [tab, setTab] = useState(TABS[0])
  const { playlist } = sp

  if (sp.status === 'loading' && !sp.busy && !playlist) return <LoadingState label="Loading your playlist…" />
  if (sp.status === 'error') {
    return <EmptyState title="Could not load your playlist" message={sp.loadError}><button className="btn btn-primary" onClick={sp.retry}>Try again</button></EmptyState>
  }

  const errorBox = sp.error && <p className="banner" role="alert">{sp.error}</p>

  if (!playlist) {
    return <>{errorBox}<PlaylistSetup profile={profile} missing={missing} assessed={Boolean(assessments[career.id])} loading={sp.busy} onGenerate={sp.generate} /></>
  }

  const pending = playlist.modules.some((m) => m.needs)
  const regenerate = () => {
    if (window.confirm('Create a new playlist? Progress on this one will be replaced.')) sp.generate(playlist.hoursPerWeek, playlist.preferredWeeks, true)
  }

  return (
    <>
      {errorBox}
      <PlaylistOverview key={`${playlist.id}:${playlist.hoursPerWeek}`} playlist={playlist} busy={sp.busy} onHours={sp.changeHours} onRecheck={() => sp.adapt()} onRegenerate={regenerate} />
      {sp.busy && <p className="working" role="status"><span className="spinner" />Updating your playlist…</p>}
      {pending && !sp.busy && (
        <div className="banner">
          <span>Extra lessons are waiting to be generated.</span>
          <button className="btn btn-primary" onClick={() => sp.adapt()}>Generate them now</button>
        </div>
      )}
      <div className="badges tabs">
        {TABS.map((t) => <button key={t} className={`chip ${tab === t ? 'on' : ''}`} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
      </div>
      {tab === 'Playlist' && (
        <div className="grid split">
          <div className="stack">
            {playlist.modules.map((m, i) => (
              <ModuleCard key={m.id} module={m} number={i + 1} busy={sp.busy} result={sp.result?.moduleId === m.id ? sp.result : null}
                onStatus={sp.setStatus} onStartQuiz={sp.startQuiz} onSubmitQuiz={sp.submitQuiz} />
            ))}
          </div>
          <div className="side-panel"><AdaptationLog items={playlist.adaptations} limit={4} /></div>
        </div>
      )}
      {tab === 'Daily missions' && <MissionTracker missions={playlist.missions} busy={sp.busy} onStatus={sp.setStatus} />}
      {tab === 'Weekly schedule' && <WeeklySchedule schedule={playlist.schedule} hoursPerWeek={playlist.hoursPerWeek} />}
      {tab === 'Adaptations' && <AdaptationLog items={playlist.adaptations} />}
    </>
  )
}

export default function SkillPlay() {
  const { profile, career } = useAppData()

  return (
    <>
      <PageHeader eyebrow="SkillPlay" title="Your learning playlist" description="Don't just learn. Learn what your future needs." />
      {profile && career ? <Player key={career.id} profile={profile} career={career} /> : <NeedCareer message="Create your profile so SkillPlay can personalise your playlist." />}
    </>
  )
}
