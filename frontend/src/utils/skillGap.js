// Simple rule-based estimate from self-reported skills, assessment and completed tasks.
const EXPERIENCE = { Beginner: 1, Intermediate: 2, Advanced: 3 }

export function analyseGap(career, { skills = [], experience = 'Beginner', assessment, completedSkills = [] }) {
  const rows = career.skills.map(({ name, level }) => {
    let current = skills.includes(name) ? EXPERIENCE[experience] || 1 : 0
    const tested = assessment?.skills.find((x) => x.skill === name)
    if (tested) current = tested.percent >= 70 ? Math.max(current, 2) : Math.min(current, 1)
    if (completedSkills.includes(name)) current = Math.max(current, 1)
    const gap = Math.max(0, level - current)
    return {
      name,
      current,
      required: level,
      gap,
      match: Math.min(100, Math.round((current / level) * 100)),
      priority: gap >= 2 ? 'High' : gap === 1 ? 'Medium' : 'Met',
      source: tested ? 'Assessment' : skills.includes(name) ? 'Self-reported' : completedSkills.includes(name) ? 'Roadmap' : 'No evidence yet',
    }
  })

  return {
    rows,
    existing: rows.filter((r) => r.current > 0),
    missing: rows.filter((r) => r.current === 0),
    priorities: rows.filter((r) => r.gap > 0).sort((a, b) => b.gap - a.gap || b.required - a.required),
  }
}
