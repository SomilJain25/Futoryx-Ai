import { Flag } from 'lucide-react'
import TaskCard from './TaskCard'

export default function RoadmapTimeline({ roadmap, completed, onToggle }) {
  return (
    <ol className="timeline">
      {roadmap.weeks.map((week) => {
        const count = week.tasks.filter((t) => completed[t.id]).length
        const milestones = roadmap.milestones.filter((m) => m.week === week.number)
        return (
          <li key={week.number} className={count === week.tasks.length ? 'complete' : ''}>
            <span className="marker">{week.number}</span>
            <section className="card">
              <div className="card-head">
                <h2>Week {week.number}: {week.title}</h2>
                <span className="tag">{count}/{week.tasks.length} · ~{week.hours} h</span>
              </div>
              <p className="muted">{week.objective}</p>
              {week.tasks.map((t) => <TaskCard key={t.id} task={t} done={Boolean(completed[t.id])} onToggle={onToggle} />)}
              {milestones.map((m) => <p key={m.id} className="milestone"><Flag size={15} />Milestone: {m.title}</p>)}
            </section>
          </li>
        )
      })}
    </ol>
  )
}
