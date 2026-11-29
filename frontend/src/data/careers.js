// level: 1 = Beginner, 2 = Intermediate, 3 = Advanced (target proficiency)
const s = (name, level) => ({ name, level })

export const CAREERS = [
  {
    id: 'ai-ml', title: 'AI/ML Engineer', category: 'Artificial Intelligence',
    description: 'Build, train and ship machine learning models that power intelligent products.',
    skills: [s('Python', 3), s('Mathematics & Statistics', 2), s('SQL', 2), s('Machine Learning', 3), s('Deep Learning', 2), s('Model Deployment', 2)],
  },
  {
    id: 'data-scientist', title: 'Data Scientist', category: 'Data',
    description: 'Turn messy data into predictions and insights that guide decisions.',
    skills: [s('Python', 2), s('Mathematics & Statistics', 3), s('SQL', 2), s('Data Visualization', 2), s('Machine Learning', 2)],
  },
  {
    id: 'full-stack', title: 'Full Stack Developer', category: 'Software Development',
    description: 'Design and build complete web applications, from interface to database.',
    skills: [s('HTML & CSS', 2), s('JavaScript', 3), s('React', 2), s('Node.js & APIs', 2), s('SQL', 2), s('Git', 2)],
  },
  {
    id: 'data-analyst', title: 'Data Analyst', category: 'Data',
    description: 'Query, clean and visualise data to answer real business questions.',
    skills: [s('Excel', 2), s('SQL', 3), s('Python', 1), s('Mathematics & Statistics', 2), s('Data Visualization', 3)],
  },
  {
    id: 'cloud', title: 'Cloud Engineer', category: 'Infrastructure',
    description: 'Design, automate and operate reliable systems on cloud platforms.',
    skills: [s('Linux', 2), s('Networking', 2), s('Cloud Platforms', 3), s('Docker', 2), s('Git', 2), s('Python', 1)],
  },
  {
    id: 'cybersecurity', title: 'Cybersecurity Analyst', category: 'Security',
    description: 'Monitor, investigate and defend systems against security threats.',
    skills: [s('Networking', 3), s('Linux', 2), s('Security Fundamentals', 3), s('Python', 1), s('Incident Response', 2)],
  },
]

export const getCareer = (id) => CAREERS.find((c) => c.id === id) || null

export const ALL_SKILLS = [...new Set(CAREERS.flatMap((c) => c.skills.map((k) => k.name)))].sort()

export const INTERESTS = ['Artificial Intelligence', 'Web Development', 'Data & Analytics', 'Cloud & DevOps', 'Cybersecurity', 'Mobile Apps', 'Automation', 'Product Design']

export const LEVELS = ['Not started', 'Beginner', 'Intermediate', 'Advanced']
