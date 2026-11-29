"""Request bodies and the structured shapes Gemini must return."""
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
ShortText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=80)]
StudentId = Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9-]{8,64}$")]
CareerId = Literal["ai-ml", "data-scientist", "full-stack", "data-analyst", "cloud", "cybersecurity"]
Level = Literal["Beginner", "Intermediate", "Advanced"]
Priority = Literal["High", "Medium", "Low"]


# ---------- requests ----------
class Profile(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=2, max_length=80)
    qualification: str = Field(min_length=1, max_length=80, description="Education level / degree")
    year: str = Field(min_length=1, max_length=40)
    college: str = Field(default="", max_length=120)
    branch: str = Field(default="", max_length=80)
    skills: list[ShortText] = Field(default_factory=list, max_length=60)
    interests: list[ShortText] = Field(min_length=1, max_length=30)
    targetCareer: CareerId
    experience: Level
    hours: int = Field(ge=1, le=80)
    timeline: int = Field(ge=1, le=104)


class ProfileRequest(Profile):
    studentId: StudentId | None = None


class StudentRequest(BaseModel):
    studentId: StudentId


class CareerScopedRequest(StudentRequest):
    careerId: CareerId | None = None  # defaults to the profile's target career


class SkillScore(BaseModel):
    skill: ShortText
    percent: int = Field(ge=0, le=100)


class PlanRequest(CareerScopedRequest):
    assessment: list[SkillScore] = Field(default_factory=list, max_length=20)


class AssessmentGenerateRequest(CareerScopedRequest):
    count: Literal[8] = 8


class EvaluateRequest(StudentRequest):
    assessmentId: str = Field(min_length=8, max_length=64)
    answers: dict[str, int]


class TaskCompleteRequest(StudentRequest):
    taskId: str = Field(min_length=1, max_length=120)
    completed: bool = True


class MockRequest(CareerScopedRequest):
    focus: Literal["technical", "hr", "mixed"] = "mixed"
    previous: list[Annotated[str, StringConstraints(max_length=400)]] = Field(default_factory=list, max_length=20)


# ---------- AI output ----------
class CareerRecommendation(BaseModel):
    title: Text
    careerId: CareerId | None = Field(description="Matching catalogue id, or null if none matches")
    description: Text
    technicalSkills: list[Text] = Field(min_length=1)
    softSkills: list[Text] = Field(min_length=1)
    whySuitable: Text
    entryRoles: list[Text] = Field(min_length=1)
    nextSteps: list[Text] = Field(min_length=1)


class CareerRecommendations(BaseModel):
    recommendations: list[CareerRecommendation] = Field(min_length=3, max_length=3)


class Question(BaseModel):
    skill: Text
    topic: Text
    question: Text
    options: list[Text] = Field(min_length=4, max_length=4)
    answer: int = Field(ge=0, le=3, description="Zero-based index of the correct option")
    explanation: Text


class Quiz(BaseModel):
    questions: list[Question] = Field(min_length=1)


class SkillNote(BaseModel):
    skill: Text
    priority: Priority
    explanation: Text


class GapAnalysis(BaseModel):
    summary: Text
    existing: list[Text]
    missing: list[SkillNote]
    improve: list[SkillNote]


class RoadmapTask(BaseModel):
    week: int = Field(ge=1)
    skill: Text
    title: Text
    description: Text
    hours: float = Field(gt=0)
    resources: list[Text] = Field(min_length=1, max_length=4)


class RoadmapPlan(BaseModel):
    summary: Text
    tasks: list[RoadmapTask] = Field(min_length=1)


class Project(BaseModel):
    name: Text
    description: Text
    difficulty: Level
    skills: list[Text] = Field(min_length=1)
    techStack: list[Text] = Field(min_length=1)
    features: list[Text] = Field(min_length=1)
    outcomes: list[Text] = Field(min_length=1)


class ProjectList(BaseModel):
    projects: list[Project] = Field(min_length=3, max_length=6)


class InterviewQuestion(BaseModel):
    question: Text
    sampleAnswer: Text


class InterviewSet(BaseModel):
    technical: list[InterviewQuestion] = Field(min_length=1)
    hr: list[InterviewQuestion] = Field(min_length=1)
    careerSpecific: list[InterviewQuestion] = Field(min_length=1)
    topics: list[Text] = Field(min_length=1)


class MockQuestion(BaseModel):
    question: Text
    sampleAnswer: Text
    lookingFor: list[Text] = Field(min_length=1)


# ---------- SkillPlay ----------
class PlaylistGenerateRequest(CareerScopedRequest):
    assessment: list[SkillScore] = Field(default_factory=list, max_length=20)
    missingSkills: list[ShortText] = Field(default_factory=list, max_length=30)
    hours: int | None = Field(default=None, ge=1, le=80)
    weeks: int | None = Field(default=None, ge=1, le=104)
    replace: bool = False  # an existing playlist is only overwritten when asked


class LessonRequest(CareerScopedRequest):
    lessonId: str = Field(min_length=1, max_length=64)
    status: Literal["pending", "started", "completed"] = "completed"


class CheckpointRequest(CareerScopedRequest):
    moduleId: str = Field(min_length=1, max_length=64)


class CheckpointSubmit(CheckpointRequest):
    quizId: str = Field(min_length=8, max_length=64)
    answers: dict[str, int]


class AdaptRequest(CareerScopedRequest):
    hours: int | None = Field(default=None, ge=1, le=80)
    assessment: list[SkillScore] = Field(default_factory=list, max_length=20)


class Lesson(BaseModel):
    title: Text
    objective: Text
    difficulty: Level
    minutes: int = Field(ge=10, le=180)
    outcome: Text
    exercise: Text
    searchQuery: Text = Field(description="Short topic phrase for a web search. Never a URL.")


class Module(BaseModel):
    title: Text
    skill: Text
    difficulty: Level
    outcome: Text
    lessons: list[Lesson] = Field(min_length=1, max_length=5)


class PlaylistPlan(BaseModel):
    title: Text
    summary: Text
    modules: list[Module] = Field(min_length=2, max_length=6)


class SupportPlan(BaseModel):
    reason: Text
    lessons: list[Lesson] = Field(min_length=1, max_length=3)


class CheckpointQuestion(BaseModel):
    concept: Text
    question: Text
    options: list[Text] = Field(min_length=4, max_length=4)
    answer: int = Field(ge=0, le=3, description="Zero-based index of the correct option")
    explanation: Text


class CheckpointQuiz(BaseModel):
    questions: list[CheckpointQuestion] = Field(min_length=3, max_length=5)


class VideoRequest(CareerScopedRequest):
    lessonId: str = Field(min_length=1, max_length=64)
    language: Literal["en", "hi"] = "en"
