import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import ProgressBar from '../components/common/ProgressBar'
import Logo from '../components/common/Logo'
import { useAppData } from '../hooks/useAppData'
import { ALL_SKILLS, CAREERS, INTERESTS, getCareer } from '../data/careers'
import { STEP_FIELDS, validate } from '../utils/validation'
import { useBackend } from '../hooks/useBackend'

const STEPS = ['About you', 'Interests & skills', 'Career goal', 'Time commitment', 'Review']
const BLANK = { name: '', qualification: '', year: '', college: '', branch: '', interests: [], skills: [], targetCareer: '', experience: '', hours: '8', timeline: '12' }
const LABELS = { name: 'Name', qualification: 'Qualification', year: 'Year of study', college: 'College / university', branch: 'Branch / specialisation', interests: 'Interests', skills: 'Existing skills', targetCareer: 'Target career', experience: 'Experience level', hours: 'Learning hours per week', timeline: 'Timeline (weeks)' }

export default function Onboarding() {
  const { profile, targetCareer, saveProfile, notify } = useAppData()
  const navigate = useNavigate()
  const { sync } = useBackend()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(() => ({ ...BLANK, ...profile, targetCareer: targetCareer || '' }))
  const [errors, setErrors] = useState({})

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const field = (name, control) => (
    <div className="field">
      <label htmlFor={name}>{LABELS[name]}{(name === 'college' || name === 'branch') && <span className="muted"> (optional)</span>}</label>
      {control}
      {errors[name] && <small className="error" role="alert">{errors[name]}</small>}
    </div>
  )

  const input = (name, props) => field(name, <input id={name} value={form[name]} onChange={(e) => set(name, e.target.value)} aria-invalid={Boolean(errors[name])} {...props} />)

  const select = (name, options) => field(name, (
    <select id={name} value={form[name]} onChange={(e) => set(name, e.target.value)} aria-invalid={Boolean(errors[name])}>
      <option value="">Select…</option>
      {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
    </select>
  ))

  const chips = (name, options) => (
    <fieldset className="field">
      <legend>{LABELS[name]}</legend>
      <div className="badges">
        {options.map((o) => {
          const on = form[name].includes(o)
          return (
            <button type="button" key={o} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => set(name, on ? form[name].filter((x) => x !== o) : [...form[name], o])}>
              {on && <Check size={14} />}{o}
            </button>
          )
        })}
      </div>
      {errors[name] && <small className="error" role="alert">{errors[name]}</small>}
    </fieldset>
  )

  const same = (list) => list.map((x) => [x, x])
  const show = (key) => {
    if (key === 'targetCareer') return getCareer(form[key])?.title
    if (Array.isArray(form[key])) return form[key].join(', ') || 'None'
    return form[key] || 'Not provided'
  }

  const submit = (e) => {
    e.preventDefault()
    const found = validate(form, STEP_FIELDS[step] || STEP_FIELDS.flat())
    setErrors(found)
    if (Object.keys(found).length) return
    if (step < STEPS.length - 1) {
      setStep(step + 1)
      return
    }
    const saved = { ...form, name: form.name.trim(), college: form.college.trim(), branch: form.branch.trim(), hours: Number(form.hours), timeline: Number(form.timeline) }
    saveProfile(saved)
    notify('Profile saved.')
    sync(saved).catch((error) => notify(`Saved on this device only. ${error.message}`))
    navigate('/')
  }

  return (
    <div className="narrow">
      <Logo tagline />
      <PageHeader title={profile ? 'Edit your profile' : 'Create your student profile'} description="Saved in this browser and on your Futoryx backend." />
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s} className={i === step ? 'current' : i < step ? 'past' : ''} aria-current={i === step ? 'step' : undefined}>
            <span>{i < step ? <Check size={14} /> : i + 1}</span><small>{s}</small>
          </li>
        ))}
      </ol>
      <ProgressBar value={Math.round(((step + 1) / STEPS.length) * 100)} label={`Step ${step + 1} of ${STEPS.length}`} />

      <form className="card" onSubmit={submit} noValidate>
        <h2>{STEPS[step]}</h2>
        {step === 0 && (
          <>
            {input('name', { autoComplete: 'name', maxLength: 80 })}
            {select('qualification', same(['High school', 'Diploma', 'B.Tech / B.E.', 'BCA', 'B.Sc', 'MCA', 'M.Tech', 'M.Sc', 'Other']))}
            {select('year', same(['1st year', '2nd year', '3rd year', '4th year', 'Final year (5th)', 'Graduated']))}
            {input('college', { maxLength: 120 })}
            {input('branch', { maxLength: 80 })}
          </>
        )}
        {step === 1 && <>{chips('interests', INTERESTS)}{chips('skills', ALL_SKILLS)}</>}
        {step === 2 && (
          <>
            {select('targetCareer', CAREERS.map((c) => [c.id, c.title]))}
            {select('experience', same(['Beginner', 'Intermediate', 'Advanced']))}
          </>
        )}
        {step === 3 && (
          <>
            {input('hours', { type: 'number', min: 1, max: 80 })}
            {input('timeline', { type: 'number', min: 1, max: 104 })}
          </>
        )}
        {step === 4 && (
          <dl className="summary">
            {STEP_FIELDS.flat().map((key) => <div key={key}><dt>{LABELS[key]}</dt><dd>{show(key)}</dd></div>)}
          </dl>
        )}
        <div className="actions between">
          <button type="button" className="btn" disabled={step === 0} onClick={() => { setErrors({}); setStep(step - 1) }}>Previous</button>
          <button type="submit" className="btn btn-primary">{step === STEPS.length - 1 ? 'Save profile' : 'Next'}</button>
        </div>
      </form>
    </div>
  )
}
