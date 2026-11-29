const p = (id, name, difficulty, description, skills, outcomes, careers) => ({ id, name, difficulty, description, skills, outcomes, careers })

export const PROJECTS = [
  p('house-price', 'House Price Prediction', 'Beginner', 'Predict property prices from features such as size and location.', ['Python', 'Mathematics & Statistics', 'Machine Learning'], ['Clean tabular data', 'Train and evaluate a regression model'], ['ai-ml', 'data-scientist']),
  p('spam', 'Spam Email Classifier', 'Beginner', 'Classify messages as spam or legitimate using text features.', ['Python', 'Machine Learning'], ['Text preprocessing', 'Precision and recall trade-offs'], ['ai-ml', 'data-scientist', 'cybersecurity']),
  p('portfolio', 'Personal Portfolio Website', 'Beginner', 'A responsive site that presents your work to recruiters.', ['HTML & CSS', 'JavaScript', 'Git'], ['Responsive layout', 'Deploy a static site'], ['full-stack']),
  p('expense', 'Expense Tracker', 'Intermediate', 'Record, categorise and chart spending with persistent storage.', ['JavaScript', 'React', 'SQL'], ['CRUD flows', 'State management and data modelling'], ['full-stack', 'data-analyst']),
  p('sentiment', 'Sentiment Analysis', 'Intermediate', 'Detect positive or negative opinion in product reviews.', ['Python', 'Machine Learning', 'Data Visualization'], ['NLP basics', 'Communicate model results'], ['ai-ml', 'data-scientist', 'data-analyst']),
  p('image', 'Image Classification', 'Advanced', 'Train a neural network to recognise categories of images.', ['Python', 'Deep Learning', 'Model Deployment'], ['Transfer learning', 'Serve a model'], ['ai-ml']),
  p('sales-dash', 'Sales Insights Dashboard', 'Beginner', 'Analyse a sales dataset and present the findings visually.', ['Excel', 'SQL', 'Data Visualization'], ['Write analytical queries', 'Design a clear dashboard'], ['data-analyst', 'data-scientist']),
  p('cloud-deploy', 'Containerised App Deployment', 'Intermediate', 'Package a small web app and deploy it to a cloud platform.', ['Linux', 'Docker', 'Cloud Platforms'], ['Build container images', 'Deploy and monitor a service'], ['cloud']),
  p('log-monitor', 'Log Anomaly Monitor', 'Intermediate', 'Parse server logs and flag suspicious login patterns in your own lab.', ['Python', 'Linux', 'Security Fundamentals'], ['Log analysis', 'Write detection rules'], ['cybersecurity', 'cloud']),
]
