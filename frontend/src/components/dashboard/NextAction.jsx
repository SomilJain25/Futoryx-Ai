import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAppData } from '../../hooks/useAppData'

export default function NextAction() {
  const { profile, targetCareer, assessments, roadmap, completed } = useAppData()
  const task = roadmap?.tasks.find((t) => !completed[t.id])

  let step = { title: 'Create your student profile', text: 'Tell Futoryx about your goals and skills.', to: '/onboarding', cta: 'Start onboarding' }
  if (profile && !assessments[targetCareer]) step = { title: 'Take your skill assessment', text: 'Get a first readiness signal for your target career.', to: '/assessment', cta: 'Start assessment' }
  else if (profile && task) step = { title: task.title, text: 'This is the next open task in your roadmap.', to: '/roadmap', cta: 'Open roadmap' }
  else if (profile) step = { title: 'Practise for interviews', text: 'Your roadmap tasks are all complete.', to: '/interview', cta: 'Practise now' }

  return (
    <section className="card next-action">
      <p className="eyebrow">Recommended next action</p>
      <h2>{step.title}</h2>
      <p className="muted">{step.text}</p>
      <Link className="btn btn-primary" to={step.to}>{step.cta}<ArrowRight size={16} /></Link>
    </section>
  )
}
