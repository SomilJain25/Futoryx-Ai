const q = (question, hint) => ({ question, hint })

export const CATEGORIES = [
  { id: 'career', label: 'Career-specific' },
  { id: 'python', label: 'Python & Programming', questions: [
    q('What is the difference between a list and a tuple?', 'Mutability, hashability and typical uses.'),
    q('Explain how exceptions are handled in Python.', 'try, except, else, finally; catch specific errors.'),
    q('What is a generator and when would you use one?', 'yield, lazy evaluation, memory use.'),
  ] },
  { id: 'dsa', label: 'DSA Fundamentals', questions: [
    q('Compare arrays and linked lists.', 'Access, insertion and memory layout costs.'),
    q('How does binary search work and what does it require?', 'Sorted data; halve the range; O(log n).'),
    q('How does a hash table handle collisions?', 'Chaining versus open addressing; load factor.'),
  ] },
  { id: 'sql', label: 'Database & SQL', questions: [
    q('Explain the difference between WHERE and HAVING.', 'Rows before grouping versus groups after.'),
    q('What is normalisation?', 'Reducing redundancy; first to third normal form.'),
    q('What does an index do, and what does it cost?', 'Faster reads; extra storage and slower writes.'),
  ] },
  { id: 'ml', label: 'Machine Learning', questions: [
    q('What is the bias-variance trade-off?', 'Underfitting versus overfitting.'),
    q('Why keep a separate test set?', 'Unbiased estimate; avoid leakage.'),
    q('When is accuracy a misleading metric?', 'Imbalanced classes; precision, recall, F1.'),
  ] },
  { id: 'hr', label: 'HR & Behavioral', questions: [
    q('Tell me about yourself.', 'Present, past, future in under two minutes.'),
    q('Describe a challenge you faced in a project.', 'Use STAR: Situation, Task, Action, Result.'),
    q('Why are you interested in this role?', 'Connect the role to things you have actually built or studied.'),
  ] },
]

export const CAREER_QUESTIONS = {
  'ai-ml': [q('How would you take a model from notebook to production?', 'Packaging, API, monitoring, data drift.'), q('How do you detect and reduce overfitting?', 'Validation curves, regularisation, more data.')],
  'data-scientist': [q('How would you design an A/B test?', 'Hypothesis, metric, sample size, significance.'), q('How do you handle missing data?', 'Understand why it is missing before imputing or dropping.')],
  'full-stack': [q('What happens when you type a URL and press Enter?', 'DNS, TCP/TLS, HTTP, rendering.'), q('How would you secure a login system?', 'Password hashing, HTTPS, sessions, rate limiting.')],
  'data-analyst': [q('How do you check that a dataset is trustworthy?', 'Duplicates, ranges, missing values, source.'), q('How would you explain a finding to a non-technical audience?', 'Lead with the decision; one clear chart.')],
  cloud: [q('What is the difference between vertical and horizontal scaling?', 'Bigger machine versus more machines.'), q('Why use infrastructure as code?', 'Repeatability, review, drift control.')],
  cybersecurity: [q('Symmetric versus asymmetric encryption?', 'One shared key versus a key pair.'), q('How would you respond to a suspected phishing incident?', 'Report, contain, reset credentials, review logs.')],
}

export const TIPS = [
  'Think aloud so the interviewer can follow your reasoning.',
  'Clarify inputs and constraints before writing code.',
  'Prepare two projects you can explain in depth.',
  'Practise behavioral answers with the STAR structure.',
]
