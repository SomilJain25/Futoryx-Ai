// Small sample bank. `answer` is the index of the correct option.
const q = (id, skill, topic, question, options, answer) => ({ id, skill, topic, question, options, answer })

const BANK = {
  py1: q('py1', 'Python', 'Python data types', 'Which Python type is immutable?', ['list', 'dict', 'tuple', 'set'], 2),
  py2: q('py2', 'Python', 'Comprehensions and functions', 'What does [x*x for x in range(3)] return?', ['[0, 1, 4]', '[1, 4, 9]', '[0, 2, 4]', 'A generator'], 0),
  st1: q('st1', 'Mathematics & Statistics', 'Descriptive statistics', 'Which measure is least affected by extreme outliers?', ['Mean', 'Median', 'Range', 'Variance'], 1),
  sq1: q('sq1', 'SQL', 'Filtering and grouping', 'Which clause filters groups after GROUP BY?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 1),
  sq2: q('sq2', 'SQL', 'Joins', 'Which join keeps every row of the left table?', ['INNER JOIN', 'CROSS JOIN', 'LEFT JOIN', 'None of these'], 2),
  ml1: q('ml1', 'Machine Learning', 'Overfitting and validation', 'A model scores high on training data but low on new data. This is:', ['Underfitting', 'Overfitting', 'Regularisation', 'Normalisation'], 1),
  ml2: q('ml2', 'Machine Learning', 'Problem types', 'Predicting a house price is which kind of task?', ['Classification', 'Clustering', 'Regression', 'Dimensionality reduction'], 2),
  dl1: q('dl1', 'Deep Learning', 'Neural network basics', 'What is the role of an activation function?', ['Add non-linearity', 'Load data', 'Split the dataset', 'Store weights'], 0),
  dv1: q('dv1', 'Data Visualization', 'Choosing charts', 'Which chart best shows a trend over time?', ['Pie chart', 'Line chart', 'Treemap', 'Radar chart'], 1),
  xl1: q('xl1', 'Excel', 'Spreadsheet formulas', 'In Excel, what does $A$1 mean?', ['A currency value', 'An absolute reference', 'A text value', 'A named sheet'], 1),
  ht1: q('ht1', 'HTML & CSS', 'Layout fundamentals', 'Which CSS feature is designed for two-dimensional layouts?', ['float', 'Flexbox', 'Grid', 'position'], 2),
  js1: q('js1', 'JavaScript', 'JavaScript language basics', 'What does === compare?', ['Value only', 'Type only', 'Value and type', 'Memory size'], 2),
  js2: q('js2', 'JavaScript', 'Asynchronous JavaScript', 'What does an async function always return?', ['undefined', 'A Promise', 'A callback', 'An array'], 1),
  re1: q('re1', 'React', 'React state and rendering', 'What should you use to give list items a stable identity?', ['ref', 'key', 'id state', 'className'], 1),
  ap1: q('ap1', 'Node.js & APIs', 'REST APIs', 'Which HTTP method is typically used to create a resource?', ['GET', 'POST', 'DELETE', 'HEAD'], 1),
  gt1: q('gt1', 'Git', 'Version control', 'Which command records staged changes?', ['git add', 'git push', 'git commit', 'git fetch'], 2),
  lx1: q('lx1', 'Linux', 'Linux permissions', 'Which command changes file permissions?', ['chmod', 'ls', 'grep', 'pwd'], 0),
  nw1: q('nw1', 'Networking', 'Network protocols', 'What does DNS do?', ['Encrypts traffic', 'Resolves names to IP addresses', 'Assigns MAC addresses', 'Compresses data'], 1),
  nw2: q('nw2', 'Networking', 'Ports and services', 'Which port does HTTPS use by default?', ['21', '25', '80', '443'], 3),
  cp1: q('cp1', 'Cloud Platforms', 'Cloud service models', 'Renting virtual machines is an example of:', ['SaaS', 'IaaS', 'FaaS', 'On-premises'], 1),
  dk1: q('dk1', 'Docker', 'Containers', 'A Docker container is created from:', ['An image', 'A volume', 'A network', 'A registry key'], 0),
  se1: q('se1', 'Security Fundamentals', 'Security principles', 'The CIA triad stands for:', ['Control, Identity, Access', 'Confidentiality, Integrity, Availability', 'Cipher, Integrity, Audit', 'Confidentiality, Identity, Audit'], 1),
  se2: q('se2', 'Security Fundamentals', 'Common attacks', 'The main defence against SQL injection is:', ['Longer passwords', 'Parameterised queries', 'A faster server', 'Hiding the URL'], 1),
  ir1: q('ir1', 'Incident Response', 'Incident handling', 'After confirming an active compromise, a priority is to:', ['Delete all logs', 'Contain the affected system', 'Ignore it until morning', 'Post it publicly'], 1),
}

const SETS = {
  'ai-ml': ['py1', 'py2', 'st1', 'sq1', 'ml1', 'ml2', 'dl1'],
  'data-scientist': ['py1', 'py2', 'st1', 'sq1', 'sq2', 'dv1', 'ml1'],
  'full-stack': ['ht1', 'js1', 'js2', 're1', 'ap1', 'sq2', 'gt1'],
  'data-analyst': ['xl1', 'sq1', 'sq2', 'py1', 'st1', 'dv1'],
  cloud: ['lx1', 'nw1', 'nw2', 'cp1', 'dk1', 'gt1', 'py1'],
  cybersecurity: ['nw1', 'nw2', 'lx1', 'se1', 'se2', 'ir1', 'py1'],
}

export const getQuestions = (careerId) => (SETS[careerId] || []).map((id) => BANK[id])
