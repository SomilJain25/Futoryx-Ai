// All numbers here are derived from stored data only.
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

export const formatDate = (iso) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })

export const percent = (part, total) => (total ? Math.round((part / total) * 100) : 0)

export function weeklyActivity(completed) {
  const stamps = Object.values(completed).map((iso) => dayKey(new Date(iso)))
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return {
      day: d.toLocaleDateString(undefined, { weekday: 'short' }),
      tasks: stamps.filter((k) => k === dayKey(d)).length,
    }
  })
}

export function roadmapStats(roadmap, completed) {
  if (!roadmap) return { done: [], total: 0, percent: 0, milestonesDone: [], milestonesNext: [], skillProgress: [] }

  const done = roadmap.tasks
    .filter((t) => completed[t.id])
    .map((t) => ({ ...t, completedAt: completed[t.id] }))
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt))

  const isDone = (m) => m.taskIds.every((id) => completed[id])
  const milestonesDone = roadmap.milestones.filter(isDone).map((m) => ({
    ...m, completedAt: m.taskIds.map((id) => completed[id]).sort().at(-1),
  }))

  const skillProgress = roadmap.milestones.map((m) => ({
    skill: m.skill,
    percent: percent(m.taskIds.filter((id) => completed[id]).length, m.taskIds.length),
  }))

  return {
    done,
    total: roadmap.tasks.length,
    percent: percent(done.length, roadmap.tasks.length),
    milestonesDone,
    milestonesNext: roadmap.milestones.filter((m) => !isDone(m)),
    skillProgress,
  }
}

export function skillsLearned(profile, stats) {
  return [...new Set([...(profile?.skills || []), ...stats.milestonesDone.map((m) => m.skill)])]
}
