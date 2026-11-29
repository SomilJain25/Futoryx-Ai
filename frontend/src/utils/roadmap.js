// Rule-based starter roadmap (not AI). The returned shape is what the UI expects,
// so a backend-generated roadmap can replace it later.
const TEMPLATES = [
  (s) => `Study the core concepts of ${s}`,
  (s) => `Complete guided exercises in ${s}`,
  (s) => `Build a small practice exercise using ${s}`,
  (s) => `Write notes and self-test on ${s}`,
]

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export function buildRoadmap(career, timeline = 12, hours = 8) {
  if (!career) return null

  const tasks = career.skills.flatMap(({ name }) =>
    TEMPLATES.map((make, i) => ({ id: `${career.id}:${slug(name)}:${i}`, title: make(name), skill: name })),
  )
  const count = Math.max(1, Math.min(Number(timeline) || 12, tasks.length))

  const weeks = Array.from({ length: count }, (_, i) => {
    const slice = tasks.slice(Math.floor((i * tasks.length) / count), Math.floor(((i + 1) * tasks.length) / count))
    const skills = [...new Set(slice.map((t) => t.skill))]
    return {
      number: i + 1,
      title: skills.join(' + '),
      objective: `Make measurable progress in ${skills.join(' and ')}.`,
      hours: Number(hours) || 8,
      tasks: slice,
    }
  })

  const milestones = career.skills.map(({ name }) => {
    const own = tasks.filter((t) => t.skill === name)
    const week = weeks.findLast((w) => w.tasks.some((t) => t.skill === name)).number
    return { id: slug(name), title: `${name} foundations complete`, skill: name, week, taskIds: own.map((t) => t.id) }
  })

  return { careerId: career.id, weeks, tasks, milestones }
}
