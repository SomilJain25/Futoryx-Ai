import { Link } from 'react-router-dom'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { BookOpenCheck, CheckCheck, FolderCheck, Route } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import StatCard from '../components/common/StatCard'
import Card from '../components/common/Card'
import ActivityChart from '../components/common/ActivityChart'
import EmptyState from '../components/common/EmptyState'
import SkillBadge from '../components/common/SkillBadge'
import { useAppData } from '../hooks/useAppData'
import { PROJECTS } from '../data/projects'
import ServerProgress from '../components/roadmap/ServerProgress'
import { formatDate, skillsLearned, weeklyActivity } from '../utils/progress'

export default function Progress() {
  const { profile, completed, projects, stats } = useAppData()
  const skills = skillsLearned(profile, stats)
  const finished = Object.entries(projects)
    .filter(([, p]) => p.status === 'done')
    .map(([id, p]) => p.details || PROJECTS.find((x) => x.id === id))
    .filter(Boolean)
  const activity = weeklyActivity(completed)

  return (
    <>
      <PageHeader title="Progress Tracker" description="Calculated only from what you have recorded in this browser." />
      <div className="grid four">
        <StatCard icon={Route} label="Roadmap completion" value={`${stats.percent}%`} />
        <StatCard icon={CheckCheck} label="Completed tasks" value={stats.done.length} note={`of ${stats.total} in this roadmap`} />
        <StatCard icon={BookOpenCheck} label="Skills developed" value={skills.length} note="Includes self-reported" />
        <StatCard icon={FolderCheck} label="Completed projects" value={finished.length} />
      </div>
      <ServerProgress />
      <div className="grid two">
        <Card title="Weekly learning activity" badge="Last 7 days">
          {activity.some((d) => d.tasks) ? <ActivityChart data={activity} /> : (
            <EmptyState title="No activity this week" message="Tick off roadmap tasks to fill this chart."><Link className="btn" to="/roadmap">Open roadmap</Link></EmptyState>
          )}
        </Card>
        <Card title="Progress by skill">
          {stats.done.length ? (
            <div className="chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.skillProgress} layout="vertical" margin={{ left: 0, right: 12 }}>
                  <XAxis type="number" domain={[0, 100]} unit="%" fontSize={12} />
                  <YAxis type="category" dataKey="skill" width={130} fontSize={11} interval={0} />
                  <Tooltip formatter={(v) => `${v}%`} />
                  <Bar dataKey="percent" name="Complete" fill="#171C25" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState title="Nothing to chart yet" message="Complete a task to see progress per skill." />}
        </Card>
      </div>
      <div className="grid three">
        <Card title="Skills developed">
          {skills.length ? <div className="badges">{skills.map((s) => <SkillBadge key={s} name={s} tone="good" />)}</div> : <p className="muted">None recorded yet.</p>}
        </Card>
        <Card title="Milestone history">
          {stats.milestonesDone.length
            ? <ul className="rows">{stats.milestonesDone.map((m) => <li key={m.id}><span>{m.title}</span><small className="muted">{formatDate(m.completedAt)}</small></li>)}</ul>
            : <p className="muted">No milestones reached yet.</p>}
        </Card>
        <Card title="Completed projects">
          {finished.length
            ? <ul className="rows">{finished.map((p) => <li key={p.id}><span>{p.name}</span><small className="muted">{formatDate(projects[p.id].updatedAt)}</small></li>)}</ul>
            : <p className="muted">No completed projects yet.</p>}
        </Card>
      </div>
    </>
  )
}
