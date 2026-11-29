"""TEST DOUBLE ONLY. Stands in for Gemini inside automated tests; the app never imports it."""
import json
import re


def fake_response(prompt: str, schema: dict) -> str:
    title = schema["title"]
    data = json.loads(prompt.split("DATA (JSON):\n", 1)[1])
    qa = {"question": "TEST question?", "sampleAnswer": "TEST answer."}
    note = {"skill": "React", "priority": "High", "explanation": "TEST explanation."}
    if title == "CareerRecommendations":
        item = {"title": "TEST career", "careerId": "full-stack", "description": "d", "technicalSkills": ["a"],
                "softSkills": ["b"], "whySuitable": "w", "entryRoles": ["r"], "nextSteps": ["n"]}
        out = {"recommendations": [{**item, "title": f"TEST career {i}"} for i in range(3)]}
    elif title == "Quiz":
        count = int(re.search(r"Write (\d+)", prompt).group(1))
        out = {"questions": [{"skill": data["skills"][i % len(data["skills"])], "topic": f"topic {i}",
                              "question": f"TEST question {i}?", "options": ["right", "b", "c", "d"],
                              "answer": 0, "explanation": "e"} for i in range(count)]}
    elif title == "GapAnalysis":
        out = {"summary": "TEST gap summary.", "existing": ["Git"], "missing": [note], "improve": []}
    elif title == "RoadmapPlan":
        weeks = int(re.search(r"Create a (\d+)-week", prompt).group(1))
        out = {"summary": "TEST roadmap.", "tasks": [
            {"week": w, "skill": data["skills"][(w - 1) % len(data["skills"])], "title": f"TEST task {w}.{n}",
             "description": "d", "hours": 8, "resources": ["Official docs"]}
            for w in range(1, weeks + 1) for n in (1, 2)]}
    elif title == "ProjectList":
        out = {"projects": [{"name": f"TEST project {level}", "description": "d", "difficulty": level,
                             "skills": ["React"], "techStack": ["Vite"], "features": ["f"], "outcomes": ["o"]}
                            for level in ("Beginner", "Intermediate", "Advanced")]}
    elif title == "InterviewSet":
        out = {"technical": [qa], "hr": [qa], "careerSpecific": [qa], "topics": ["TEST topic"]}
    elif title in ("PlaylistPlan", "SupportPlan"):
        def lesson(name):
            return {"title": name, "objective": "o", "difficulty": "Beginner", "minutes": 60, "outcome": "out",
                    "exercise": "TEST exercise", "searchQuery": f"{name} basics & more"}
        if title == "SupportPlan":
            out = {"reason": "TEST reason.", "lessons": [lesson(f"TEST support {len(data['existingLessons'])}")]}
        else:
            out = {"title": "TEST playlist", "summary": "TEST summary.", "modules": [
                {"title": f"TEST module {m}", "skill": skill, "difficulty": "Beginner", "outcome": "o",
                 "lessons": [lesson(f"TEST lesson {m}.{n}") for n in (1, 2)]}
                for m, skill in enumerate(["JavaScript", "React", "SQL"], 1)]}
    elif title == "CheckpointQuiz":
        out = {"questions": [{"concept": f"concept {i}", "question": f"TEST checkpoint {i}?",
                              "options": ["right", "b", "c", "d"], "answer": 0, "explanation": "e"} for i in range(4)]}
    else:
        out = {**qa, "lookingFor": ["clarity"]}
    return json.dumps(out)
