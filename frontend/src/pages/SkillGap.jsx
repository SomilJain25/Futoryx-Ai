import { Link } from 'react-router-dom'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import ProgressBar from '../components/common/ProgressBar'
import SkillBadge from '../components/common/SkillBadge'
import EmptyState from '../components/common/EmptyState'
import AiPanel from '../components/common/AiPanel'
import { useAppData } from '../hooks/useAppData'
import { LEVELS, getCareer } from '../data/careers'
import { SAMPLE_GAP_CAREER, SAMPLE_GAP_SKILLS } from '../data/sample'
import { analyseGap } from '../utils/skillGap'
import GapReport from '../components/assessment/GapReport'
import { analyzeSkillGap } from '../services/api'
import { toScores } from '../utils/scores'

export default function SkillGap() {
  const { profile, career, assessments, stats, ai, saveAI } = useAppData()
  const sample = !profile
  const shown = sample ? getCareer(SAMPLE_GAP_CAREER) : career
  const gap = analyseGap(shown, sample
    ? { skills: SAMPLE_GAP_SKILLS }
    : { skills: profile.skills, experience: profile.experience, assessment: assessments[shown.id], completedSkills: stats.milestonesDone.map((m) => m.skill) })

  const badges = (rows, tone) => (rows.length
    ? <div className="badges">{rows.map((r) => <SkillBadge key={r.name} name={r.name} tone={tone} />)}</div>
    : <p className="muted">None.</p>)

  return (
    <>
      <PageHeader title="Skill Gap Analysis" description={`Target: ${shown.title}. A rule-based estimate, not AI output.`} />
      {sample && (
        <div className="banner">
          <span><strong>Sample preview.</strong> This is an example student, not your data.</span>
          <Link className="btn btn-primary" to="/onboarding">Create profile</Link>
        </div>
      )}
      <div className="grid three">
        <Card title="Existing skills">{badges(gap.existing, 'good')}</Card>
        <Card title="Required skills">{badges(gap.rows, 'neutral')}</Card>
        <Card title="Missing skills">{badges(gap.missing, 'warn')}</Card>
      </div>
      <div className="grid split">
        <Card title="Current vs. required level" badge={sample ? 'Sample' : 'Estimate'}>
          {gap.rows.map((r) => (
            <div key={r.name} className="gap-row">
              <ProgressBar label={r.name} value={r.match} />
              <small className="muted">{LEVELS[r.current]} → {LEVELS[r.required]} · {r.source}</small>
            </div>
          ))}
        </Card>
        <Card title="Development priorities">
          {gap.priorities.length ? (
            <ol className="rows">
              {gap.priorities.map((r) => <li key={r.name}><span>{r.name}</span><SkillBadge name={r.priority} tone={r.priority === 'High' ? 'warn' : 'neutral'} /></li>)}
            </ol>
          ) : <EmptyState title="Targets met" message="Move on to projects and interview practice." />}
          <h3>Recommended next steps</h3>
          <ul>
            {gap.priorities[0] && <li>Start with {gap.priorities[0].name}.</li>}
            {!sample && !assessments[shown.id] && <li><Link to="/assessment">Take the assessment</Link> to check your levels.</li>}
            <li><Link to="/roadmap">Follow your roadmap</Link>.</li>
            <li><Link to="/projects">Pick a practice project</Link>.</li>
          </ul>
        </Card>
      </div>
      <AiPanel key={shown.id} title="AI skill gap analysis" description="Get a Gemini analysis of your gaps, with reasons and priorities." action="Analyze my skill gaps"
        run={async (id) => saveAI(`gap:${shown.id}`, await analyzeSkillGap({ studentId: id, careerId: shown.id, assessment: toScores(assessments[shown.id]) }))} />
      {!sample && ai[`gap:${shown.id}`] && <GapReport report={ai[`gap:${shown.id}`]} />}
    </>
  )
}
