export const toScores = (assessment) => assessment?.skills.map(({ skill, percent }) => ({ skill, percent })) || []

// Converts a backend roadmap into the shape the timeline already uses.
export function fromServerRoadmap(plan) {
  const weeks = Array.from({ length: plan.weeks }, (_, i) => {
    const tasks = plan.tasks.filter((t) => t.week === i + 1)
    const skills = [...new Set(tasks.map((t) => t.skill))]
    return {
      number: i + 1,
      title: skills.join(' + '),
      objective: `Make measurable progress in ${skills.join(' and ')}.`,
      hours: Math.round(tasks.reduce((sum, t) => sum + t.hours, 0) * 10) / 10,
      tasks,
    }
  })
  const milestones = [...new Set(plan.tasks.map((t) => t.skill))].map((skill) => {
    const own = plan.tasks.filter((t) => t.skill === skill)
    return { id: skill, skill, title: `${skill} tasks complete`, week: Math.max(...own.map((t) => t.week)), taskIds: own.map((t) => t.id) }
  })
  milestones.sort((a, b) => a.week - b.week)
  return { careerId: plan.careerId, ai: true, summary: plan.summary, requestedWeeks: plan.requestedWeeks, weeks, tasks: plan.tasks, milestones }
}
