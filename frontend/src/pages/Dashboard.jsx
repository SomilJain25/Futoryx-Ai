import { Link } from 'react-router-dom'
import { BookOpenCheck, Gauge, Route, Target } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import StatCard from '../components/common/StatCard'
import Card from '../components/common/Card'
import ActivityChart from '../components/common/ActivityChart'
import AiPanel from '../components/common/AiPanel'
import EmptyState from '../components/common/EmptyState'
import NextAction from '../components/dashboard/NextAction'
import { useAppData } from '../hooks/useAppData'
import { formatDate, skillsLearned, weeklyActivity } from '../utils/progress'
import { SAMPLE_ACTIVITY } from '../data/sample'
import CareerRecommendations from '../components/career/CareerRecommendations'
import { recommendCareers } from '../services/api'

export default function Dashboard() {
  const { profile, career, targetCareer, assessments, completed, stats, ai, saveAI } = useAppData()
  const assessment = assessments[targetCareer]
  const hasActivity = Object.keys(completed).length > 0

  return (
    <>
      <PageHeader eyebrow="Your future, intelligently built." title={profile ? `Welcome back, ${profile.name.split(' ')[0]}` : 'Welcome to Futoryx'} description={career ? `Career goal: ${career.title}` : 'No career goal selected yet.'}>
        <Link className="btn" to="/onboarding">{profile ? 'Edit profile' : 'Create profile'}</Link>
      </PageHeader>

      <div className="grid four">
        <StatCard icon={Target} label="Career goal" value={<span className="stat-text">{career?.title || 'Not set'}</span>} note={career?.category} />
        <StatCard icon={Gauge} label="Career readiness" value={assessment ? `${assessment.percent}%` : 'Unassessed'} note={assessment ? `From your latest ${assessment.review ? 'AI' : 'sample'} quiz` : 'Take an assessment to see this'} />
        <StatCard icon={BookOpenCheck} label="Skills learned" value={skillsLearned(profile, stats).length} note="Self-reported and roadmap" />
        <StatCard icon={Route} label="Roadmap complete" value={`${stats.percent}%`} note={`${stats.done.length} of ${stats.total} tasks`} />
      </div>

      <div className="grid split">
        <Card title="Weekly learning activity" badge={hasActivity ? 'Last 7 days' : 'Sample data'}>
          {!hasActivity && <p className="muted">Demonstration only. Complete a roadmap task to see your own activity.</p>}
          <ActivityChart data={hasActivity ? weeklyActivity(completed) : SAMPLE_ACTIVITY} name={hasActivity ? 'Tasks completed' : 'Sample tasks'} />
        </Card>
        <NextAction />
      </div>

      <div className="grid three">
        <Card title="Upcoming milestones">
          {stats.milestonesNext.length ? (
            <ul className="rows">{stats.milestonesNext.slice(0, 4).map((m) => <li key={m.id}><span>{m.title}</span><small className="muted">Week {m.week}</small></li>)}</ul>
          ) : <EmptyState title="No milestones" message={career ? 'All milestones are complete.' : 'Select a career to build a roadmap.'} />}
        </Card>
        <Card title="Recently completed">
          {stats.done.length ? (
            <ul className="rows">{stats.done.slice(0, 4).map((t) => <li key={t.id}><span>{t.title}</span><small className="muted">{formatDate(t.completedAt)}</small></li>)}</ul>
          ) : <EmptyState title="Nothing yet" message="Completed tasks will appear here." />}
        </Card>
        <AiPanel title="AI career analysis" description={ai.careers ? 'Your top 3 matches are shown below.' : 'No AI analysis has been generated yet.'}
          action={ai.careers ? 'Refresh recommendations' : 'Get career recommendations'}
          run={async (id) => saveAI('careers', (await recommendCareers(id)).recommendations)} />
      </div>
      {ai.careers && <CareerRecommendations items={ai.careers} />}
    </>
  )
}
