import Card from '../common/Card'
import ProgressBar from '../common/ProgressBar'

export default function WeeklySchedule({ schedule, hoursPerWeek }) {
  if (!schedule.length) return <p>Nothing left to schedule.</p>

  return (
    <div className="grid three">
      {schedule.map((w) => (
        <Card key={w.week} title={`Week ${w.week}`} badge={`${w.lessons.length} lesson(s)`}>
          <ProgressBar label={`${w.minutes} of ${hoursPerWeek * 60} min planned`} value={Math.min(100, Math.round((w.minutes / (hoursPerWeek * 60)) * 100))} showValue={false} />
          <ul>{w.lessons.map((title, i) => <li key={`${i}-${title}`}>{title}</li>)}</ul>
        </Card>
      ))}
    </div>
  )
}
