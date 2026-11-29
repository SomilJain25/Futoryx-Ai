from fastapi import APIRouter

from models.schemas import CareerRecommendations, StudentRequest
from services.ai_service import generate
from services.catalog import CAREERS
from services.context import ai_profile, require_student

router = APIRouter(prefix="/api/career", tags=["Career"])


@router.post("/recommend", response_model=CareerRecommendations)
def recommend(body: StudentRequest):
    student = require_student(body.studentId)
    return generate(
        "Recommend exactly 3 distinct technology career paths for this student, best fit first. "
        "In whySuitable, refer to their actual skills, interests and experience. "
        "Set careerId only when the path matches an entry in the catalogue.",
        {"profile": ai_profile(student), "catalogue": {k: v[0] for k, v in CAREERS.items()}},
        CareerRecommendations,
    )
