# 🚀 Futoryx AI
### The Future of Career Growth
**Your future, intelligently built.**

Futoryx AI is an AI-powered career development platform designed to help students discover the right career paths, evaluate their skills, identify skill gaps, and build personalized learning journeys.

Choosing a career is difficult when students don't know which skills they need, what to learn, or where to start.

Futoryx brings career discovery, AI-powered assessments, personalized roadmaps, learning resources, and progress tracking together in one platform.

---

## 🌟 Problem Statement

Students often face difficulties while planning their careers:

- Uncertainty about which career path to choose.
- Lack of awareness about industry-required skills.
- Difficulty identifying personal skill gaps.
- Confusion about what to learn and in what order.
- Difficulty finding relevant and trustworthy learning resources.
- Lack of structured career preparation and progress tracking.

Traditional learning platforms provide courses and content, but students often struggle to understand what they should learn next.

## 💡 Our Solution

Futoryx AI provides personalized career guidance using Artificial Intelligence.

It analyzes a student's interests, existing skills, experience, and career goals to create a structured career development journey.

With Google Gemini AI integration, Futoryx helps students move from career discovery to skill assessment, learning, practical experience, and career preparation.

---

## ✨ Key Features

### 1. AI Career Explorer

Discover suitable career opportunities based on individual interests, skills, and goals.

- AI-powered career recommendations.
- Personalized career suggestions.
- Information about career roles.
- Understanding of industry-required competencies.

### 2. AI Skill Assessment

Evaluate knowledge through personalized AI-generated assessments.

- Generates 8 career-specific assessment questions.
- Questions adapt to the selected career and student's skill level.
- Evaluates existing knowledge.
- Helps identify strengths and weaknesses.

### 3. Skill Gap Analysis

Understand the difference between current abilities and career requirements.

- Identify missing skills.
- Highlight weak areas.
- Compare existing skills with target career requirements.
- Prioritize skills that need improvement.

### 4. Personalized Learning Roadmap

Get a structured learning plan based on career goals and skill gaps.

- AI-generated learning roadmap.
- Organized learning steps.
- Skill-based learning priorities.
- Clear direction for career preparation.

### 5. SkillPlay – AI-Powered Learning Playlist

<text>SkillPlay is a signature learning feature of Futoryx that transforms skill gaps into actionable learning experiences.</text>

Instead of simply telling students what to learn, SkillPlay helps them discover relevant educational videos for each lesson.

**Key features:**

- Three real YouTube video recommendations for each lesson.
- Recommendations from different YouTube channels.
- Highlights the recommended starting video with **"Start with this one"**.
- Displays video title, channel name, duration, views, and likes.
- Indicates whether a video fits the available lesson time.
- English and Hindi language selection.
- Helps students choose relevant learning content according to their learning preferences and available time.

SkillPlay makes learning more practical by connecting career goals with actual educational resources.

### 6. AI Project Recommendations

Build practical experience through career-related projects.

- Discover project ideas based on career goals.
- Get recommendations according to skill level.
- Explore practical ways to improve technical knowledge.
- Encourage hands-on learning.

### 7. AI Interview Preparation

Prepare for professional opportunities through career-specific interview practice.

- Technical and conceptual interview questions.
- Career-focused preparation.
- Practice important concepts.
- Improve interview readiness.

### 8. Progress Tracking

Monitor career development and learning activities.

- Track completed learning activities.
- Monitor learning progress.
- Visualize development.
- Stay focused on career goals.

---

## 🤖 AI Integration

Artificial Intelligence is a core component of Futoryx, not just an additional chatbot.

**AI Technology: Google Gemini API**

Gemini AI powers several important features:

| Feature | AI Application |
|---|---|
| Career Explorer | Personalized career recommendations |
| Skill Assessment | Dynamic generation of 8 assessment questions |
| Skill Gap Analysis | Identification of missing and weak skills |
| Learning Roadmap | Personalized learning plans |
| SkillPlay | Lesson-based learning resource recommendations |
| Project Recommendations | Career-relevant project ideas |
| Interview Preparation | Career-specific interview practice |

### AI Workflow

1. Student enters profile information and career interests.
2. Backend processes the student's information.
3. Relevant context is sent to Google Gemini.
4. Gemini generates personalized career guidance and learning content.
5. Backend validates and processes AI responses.
6. Results are presented through the Futoryx interface.

### SkillPlay Learning Workflow

1. Student selects a career and learning roadmap.
2. Futoryx identifies the relevant lesson and skill.
3. SkillPlay retrieves three relevant YouTube video recommendations.
4. Students can choose English or Hindi.
5. Students compare channels, video duration, views, and likes.
6. The recommended starting video is highlighted.
7. Students select resources that fit their available learning time.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Build Tool | Vite |
| Styling | CSS |
| UI Icons | Lucide React |
| Data Visualization | Recharts |
| Routing | React Router |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API |
| AI SDK | Google GenAI |
| Configuration | Python dotenv |
| Video Resources | YouTube |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git, GitHub |

---

## 🏗️ System Architecture

```text
                 STUDENT
                    |
                    v
           FUTORYX FRONTEND
              React + Vite
                    |
                    v
              FASTAPI BACKEND
                    |
          +---------+---------+
          |         |         |
          v         v         v
       Profile   Career   Assessment
          |         |         |
          +---------+---------+
                    |
                    v
                GEMINI AI
                    |
          +---------+---------+
          |         |         |
          v         v         v
       Skill Gap  Roadmap  Recommendations
          |         |
          +---------+
                    |
                    v
               SKILLPLAY
                    |
                    v
          YOUTUBE VIDEO RESOURCES
                    |
                    v
          PERSONALIZED LEARNING
                    |
                    v
             PROGRESS TRACKER
```

### Deployment Architecture

- **Frontend:** Vercel
- **Backend:** Render
- **AI Processing:** Google Gemini API
- **Learning Resources:** YouTube

---

## 🌐 Live Application

**Live Website:** https://futoryx-ai.vercel.app

**Backend API:** https://futoryx-ai.onrender.com

**API Documentation:** https://futoryx-ai.onrender.com/docs

---

## 🎥 Project Demonstration

Watch the complete working demonstration of Futoryx AI:

**[▶ Watch Futoryx AI Demo](https://drive.google.com/file/d/18o7QT69QpwKD3aV7pBNIpvLwatDBkU4E/view?usp=sharing)**

https://drive.google.com/file/d/18o7QT69QpwKD3aV7pBNIpvLwatDBkU4E/view?usp=sharing
The demonstration covers:

- Career discovery and personalized recommendations.
- AI-generated skill assessment.
- Skill gap identification.
- Personalized learning roadmap.
- SkillPlay video recommendations.
- English and Hindi learning options.
- Project recommendations.
- Interview preparation.
- Progress tracking.

---

## 💻 Local Installation

Follow these steps to run Futoryx AI on your local machine.

### Prerequisites

- Python 3.10 or above.
- Node.js and npm.
- Git.
- Google Gemini API key.

### 1. Clone the Repository

```bash
git clone https://github.com/SomilJain25/Futoryx-Ai.git

cd Futoryx-Ai
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```powershell
python -m venv venv
```

Activate it on Windows:

```powershell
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

Backend URL:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

### 3. Frontend Setup

Open a second terminal and navigate to the frontend directory:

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

## 🔐 Environment Variables and Security

Futoryx uses environment variables to manage API configuration and protect sensitive credentials.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API authentication |
| `GEMINI_MODEL` | Gemini model selection |
| `GEMINI_TIMEOUT_SECONDS` | AI request timeout |
| `FRONTEND_ORIGINS` | Allowed frontend origins for CORS |
| `VITE_API_URL` | Backend API URL used by frontend |

**Security practices:**

- API keys are stored in backend environment variables.
- Secret credentials are not exposed through frontend code.
- `.env` files are excluded from GitHub.
- Production environment variables are configured through Render and Vercel.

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

## 💡 What Makes Futoryx Different?

Futoryx focuses on connecting career discovery with actual learning and preparation.

**1. Personalized Career Guidance**

Students receive career recommendations based on their individual profiles.

**2. AI-Based Skill Evaluation**

Dynamic assessments help students understand their current knowledge and abilities.

**3. Actionable Learning Plans**

Personalized roadmaps provide structured direction instead of generic learning advice.

**4. SkillPlay Learning Experience**

Students can discover three real YouTube learning videos for each lesson, compare different channels, and choose between English and Hindi.

**5. Complete Career Development Journey**

Career discovery, assessments, learning resources, practical projects, interview preparation, and progress tracking are integrated into one platform.

---

## 🔮 Future Scope

Futoryx can be expanded with additional intelligent career development capabilities:

- Adaptive learning playlists based on quiz performance.
- AI-powered resume analysis.
- AI mock interviews with personalized feedback.
- Internship and job opportunity recommendations.
- Integration with additional learning platforms.
- Advanced career progress analytics.
- Multilingual AI career guidance.
- Personalized career readiness scoring.

---

## 👨‍💻 Developer

**Somil Jain**

B.Tech Computer Science and Engineering

GitHub: [SomilJain25](https://github.com/SomilJain25)

Project Repository: [Futoryx-Ai](https://github.com/SomilJain25/Futoryx-Ai)

---

## 🏆 Hackathon Project

Futoryx AI was developed as a solution to the AI-powered career development challenge.

Our objective is to make career guidance more accessible, personalized, and actionable through Artificial Intelligence.

We believe students should not just know what career they want to pursue — they should also know what skills to develop, what to learn next, and how to move forward.

---

## 📜 License

Developed for educational, innovation, and hackathon purposes.

---

<p align="center">
  <h2>🚀 Futoryx AI</h2>
  <strong>The Future of Career Growth</strong>
  <br/>
  Your future, intelligently built.
</p>