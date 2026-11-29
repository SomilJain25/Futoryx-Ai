// Pure assessment logic, independent of the UI.
export function scoreAssessment(questions, answers) {
  const bySkill = {}
  let correct = 0

  questions.forEach((item) => {
    const ok = answers[item.id] === item.answer
    if (ok) correct += 1
    const entry = (bySkill[item.skill] ||= { correct: 0, total: 0, missed: [] })
    entry.total += 1
    if (ok) entry.correct += 1
    else entry.missed.push(item.topic)
  })

  const skills = Object.entries(bySkill).map(([skill, v]) => ({
    skill, ...v, percent: Math.round((v.correct / v.total) * 100),
  }))

  return {
    correct,
    total: questions.length,
    percent: questions.length ? Math.round((correct / questions.length) * 100) : 0,
    skills,
    strengths: skills.filter((x) => x.percent >= 70).map((x) => x.skill),
    improvements: skills.filter((x) => x.percent < 70).map((x) => x.skill),
    nextTopics: [...new Set(skills.flatMap((x) => x.missed))],
  }
}
