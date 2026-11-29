# Futoryx AI 🚀
### The Future of Career Growth
**Your future, intelligently built.**

Futoryx AI is an AI-powered career development platform designed to help students discover suitable career paths, evaluate their skills, identify skill gaps, and build personalized learning roadmaps to achieve their career goals.

Instead of navigating career decisions through scattered resources and generic advice, Futoryx brings career exploration, AI-powered assessments, personalized learning, and progress tracking together in one platform.

---

## 🌟 Problem Statement

Many students struggle to choose the right career path because they lack proper guidance, awareness of industry requirements, and a clear understanding of the skills they need.

Common challenges include:

- Difficulty identifying suitable career opportunities.
- Lack of awareness about industry-required skills.
- No clear understanding of personal skill gaps.
- Confusion about what to learn and where to start.
- Difficulty finding relevant projects and learning resources.
- Lack of a structured way to track career preparation.

## 💡 Our Solution

Futoryx AI provides an intelligent career development experience by analyzing a student's interests, skills, experience, and career goals.

The platform uses Google Gemini AI to generate personalized recommendations, assessments, skill-gap analysis, and learning guidance.

Our goal is to turn career confusion into a structured, actionable learning journey.

---

## ✨ Key Features

### 1. AI Career Explorer
- Discover potential career paths based on personal interests and skills.
- Get AI-generated career recommendations.
- Understand career roles and their required competencies.

### 2. AI Skill Assessment
- Generates 8 career-specific assessment questions.
- Questions are personalized according to the selected career and skill level.
- Evaluate current knowledge and abilities.
- Identify strengths and areas requiring improvement.

### 3. Skill Gap Analysis
- Compare existing skills with career requirements.
- Identify missing or weak skills.
- Understand which competencies need improvement.

### 4. Personalized Learning Roadmap
- Generate an AI-powered learning roadmap.
- Organize learning into structured steps.
- Prioritize important skills.
- Follow a clearer learning direction.

### 5. AI Project Recommendations
- Discover projects relevant to the selected career.
- Get ideas based on current skill levels.
- Build practical experience through project-based learning.

### 6. AI Interview Preparation
- Prepare for career-specific interview questions.
- Practice technical and conceptual questions.
- Improve interview readiness.

### 7. Progress Tracking
- Track learning progress.
- Monitor completed activities.
- Visualize career preparation progress.
- Stay focused on learning goals.

---

## 🤖 AI Integration

Artificial Intelligence is a core part of Futoryx, not just an additional feature.

We use **Google Gemini API** to provide intelligent and personalized career guidance.

AI-powered functionality includes:

- Career recommendations based on student profiles.
- Dynamic generation of skill assessment questions.
- Personalized skill-gap analysis.
- Learning roadmap generation.
- Project recommendations.
- Interview preparation assistance.

### AI Workflow

1. Student provides profile information and selects a career goal.
2. Backend processes the student's information.
3. Relevant information is sent to Google Gemini.
4. Gemini generates personalized recommendations or learning content.
5. Backend processes and validates the response.
6. Results are displayed through the Futoryx frontend.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Build Tool | Vite |
| Styling | CSS |
| UI Icons | Lucide React |
| Charts | Recharts |
| Routing | React Router |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API |
| AI SDK | Google GenAI |
| Configuration | Python dotenv |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```text
             STUDENT
                |
                v
       FUTORYX REACT FRONTEND
                |
                v
          FASTAPI BACKEND
                |
       +--------+--------+
       |        |        |
       v        v        v
    Profile  Career   Assessment
       |        |        |
       +--------+--------+
                |
                v
          GEMINI AI API
                |
                v
      Personalized AI Results
                |
                v
        FUTORYX DASHBOARD
```

### Deployment Architecture

- Frontend: Vercel
- Backend: Render
- AI processing: Google Gemini API

---

## 🚀 Live Demo

**Live Application:** [Open Futoryx AI](https://futoryx-ai.vercel.app)

**Backend API:** https://futoryx-ai.onrender.com

**API Documentation:** https://futoryx-ai.onrender.com/docs

**Demo Video:** [Watch Futoryx AI Demo](YOUR-GOOGLE-DRIVE-VIDEO-LINK)

---

## 💻 Local Installation

Follow these steps to run Futoryx AI locally.

### Prerequisites

- Node.js and npm
- Python 3.10+
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/SomilJain25/Futoryx-Ai.git
cd Futoryx-Ai
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create and activate a virtual environment.

**Windows:**

```powershell
python -m venv venv
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_TIMEOUT_SECONDS=30
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Start the backend:

```bash
uvicorn main:app --reload
```

Backend will run at:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

---

## 🔐 Environment Variables

Keep all secret credentials private.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API authentication |
| `GEMINI_MODEL` | Gemini model selection |
| `GEMINI_TIMEOUT_SECONDS` | AI request timeout |
| `FRONTEND_ORIGINS` | Allowed frontend origins for CORS |
| `VITE_API_URL` | Backend API URL used by frontend |

**Security Notes:**
- Never upload `.env` files to GitHub.
- Never expose the Gemini API key through frontend environment variables.
- Configure backend secrets through Render environment settings.
- Configure the public backend URL through Vercel environment settings.

---

## 📂 Project Structure

```text
Futoryx-Ai/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── public/
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── routes/
│   │   ├── assessment.py
│   │   ├── career.py
│   │   ├── interview.py
│   │   ├── profile.py
│   │   ├── progress.py
│   │   ├── projects.py
│   │   ├── roadmap.py
│   │   └── skills.py
│   │
│   ├── services/
│   │   └── ai_service.py
│   ├── config.py
│   ├── main.py
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

---

## 🎯 Innovation & Impact

Futoryx focuses on making career planning more personalized, accessible, and actionable.

What makes it valuable:

- **Personalization:** Career guidance is based on individual student profiles.
- **AI-powered evaluation:** Assessments adapt to the selected career and skill level.
- **Actionable guidance:** Students receive structured roadmaps rather than generic suggestions.
- **Practical learning:** Project recommendations encourage hands-on experience.
- **Continuous improvement:** Progress tracking helps students monitor their development.

### Expected Impact

Futoryx aims to help students make better-informed career decisions, understand industry expectations, and prepare systematically for future opportunities.

---

## 🔮 Future Scope

Potential improvements include:

- Personalized learning playlists.
- Integration with external learning platforms.
- Resume analysis and improvement suggestions.
- AI-powered mock interviews with feedback.
- Internship and job opportunity recommendations.
- Advanced analytics and adaptive learning plans.
- Multilingual career guidance.

---

## 👨‍💻 Team

**Project Name:** Futoryx AI

**Developer:** Somil Jain

**GitHub:** [SomilJain25](https://github.com/SomilJain25)

**Repository:** [Futoryx-Ai](https://github.com/SomilJain25/Futoryx-Ai)

---

## 🏆 Hackathon Submission

This project was developed as part of the AI-powered career development platform hackathon challenge.

Our focus was to build a functional MVP that demonstrates how AI can help students discover careers, assess their abilities, identify skill gaps, and plan their professional growth.

---

## 📜 License

This project is developed for educational and hackathon purposes.

---

<p align="center">
  <strong>Futoryx AI</strong><br/>
  The Future of Career Growth.<br/>
  Your future, intelligently built. 🚀
</p>