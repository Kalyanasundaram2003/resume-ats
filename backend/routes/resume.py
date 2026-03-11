from fastapi import APIRouter, UploadFile, File
from fastapi.responses import JSONResponse
from services.pdf_parser import extract_text_from_file
from services.gemini import analyse_resume, match_jd, get_suggestions, validate_resume
from pydantic import BaseModel
import shutil
import os

router = APIRouter()

ALLOWED_EXTENSIONS = ['pdf', 'docx', 'txt']

class JDRequest(BaseModel):
    resume_text: str
    jd_text: str

class SuggestRequest(BaseModel):
    resume_text: str

@router.post("/analyse")
async def analyse(file: UploadFile = File(...)):
    try:
        ext = file.filename.lower().split('.')[-1]
        if ext not in ALLOWED_EXTENSIONS:
            return JSONResponse(
                status_code=400,
                content={"error": f"Only PDF, DOCX, TXT files allowed!"}
            )

        temp_path = f"temp_{file.filename}"
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        text = extract_text_from_file(temp_path, file.filename)
        os.remove(temp_path)

        if not text.strip():
            return JSONResponse(
                status_code=400,
                content={"error": "Could not extract text from file!"}
            )

        is_resume = validate_resume(text)
        if not is_resume:
            return JSONResponse(
                status_code=400,
                content={"error": "This does not look like a resume. Please upload your actual resume!"}
            )

        result = analyse_resume(text)
        return result

    except Exception as e:
        print(f"Error: {e}")
        return JSONResponse(
            status_code=500,
            content={"error": str(e)}
        )

@router.post("/match-jd")
async def match(req: JDRequest):
    try:
        result = match_jd(req.resume_text, req.jd_text)
        return result
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})

@router.post("/suggestions")
async def suggestions(req: SuggestRequest):
    try:
        result = get_suggestions(req.resume_text)
        return result
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": str(e)})