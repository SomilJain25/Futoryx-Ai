export default function TaskCard({ task, done, onToggle }) {
  return (
    <label className={`task ${done ? 'done' : ''}`}>
      <input type="checkbox" checked={done} onChange={() => onToggle(task.id)} />
      <span>
        {task.title}
        {task.description && <em>{task.description} · {task.hours} h · Resources: {task.resources.join(', ')}</em>}
      </span>
      <small>{done ? 'Completed' : 'Pending'}</small>
    </label>
  )
}
