from fastapi import APIRouter
from fastapi.responses import JSONResponse
from services.gemini import generate_questions, evaluate_answer
from pydantic import BaseModel

router = APIRouter()


class QuestionRequest(BaseModel):
    role: str
    resume_text: str


class EvaluateRequest(BaseModel):
    question: str
    answer: str
    role: str


@router.post("/interview/questions")
async def questions(req: QuestionRequest):
    try:
        result = generate_questions(req.role, req.resume_text)
        return result
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})


@router.post("/interview/evaluate")
async def evaluate(req: EvaluateRequest):
    try:
        result = evaluate_answer(req.question, req.answer, req.role)
        return result
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})