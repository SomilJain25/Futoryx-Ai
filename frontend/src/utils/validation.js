export const STEP_FIELDS = [
  ['name', 'qualification', 'year', 'college', 'branch'],
  ['interests', 'skills'],
  ['targetCareer', 'experience'],
  ['hours', 'timeline'],
]

const inRange = (v, min, max) => Number.isInteger(Number(v)) && Number(v) >= min && Number(v) <= max

const RULES = {
  name: (v) => (v.trim().length >= 2 ? '' : 'Enter your name (at least 2 characters).'),
  qualification: (v) => (v ? '' : 'Select your qualification.'),
  year: (v) => (v ? '' : 'Select your year of study.'),
  interests: (v) => (v.length ? '' : 'Pick at least one area of interest.'),
  targetCareer: (v) => (v ? '' : 'Choose a target career.'),
  experience: (v) => (v ? '' : 'Select your experience level.'),
  hours: (v) => (inRange(v, 1, 80) ? '' : 'Enter whole hours between 1 and 80.'),
  timeline: (v) => (inRange(v, 1, 104) ? '' : 'Enter whole weeks between 1 and 104.'),
}

export function validate(form, fields) {
  const errors = {}
  fields.forEach((f) => {
    const message = RULES[f]?.(form[f])
    if (message) errors[f] = message
  })
  return errors
}
