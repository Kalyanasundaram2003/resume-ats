from google import genai
import os
import json
import re
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
print(f"API Key loaded: {api_key[:10] if api_key else 'NOT FOUND'}")
client = genai.Client(api_key=api_key)

def parse_json(text: str):
    text = re.sub(r"```json|```", "", text).strip()
    return json.loads(text)

def validate_resume(text: str) -> bool:
    prompt = f"""
    Look at this text and determine if it is a resume/CV.
    A resume typically has: name, contact info, experience, education, skills.
    Return ONLY this JSON:
    {{"is_resume": true or false, "reason": "one line reason"}}
    Text: {text[:500]}
    """
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    result = parse_json(response.text)
    return result.get("is_resume", False)

def analyse_resume(resume_text: str) -> dict:
    prompt = f"""
    You are a strict professional resume reviewer with 10+ years experience.
    Analyse this resume CRITICALLY and return ONLY a JSON object.
    Be ACCURATE - don't give high scores unless truly deserved.
    A fresh graduate resume should score 40-60, experienced 60-80, excellent 80-95.
    
    Score based on:
    - overall_score: weighted average of all scores
    - ats_score: keyword density, formatting, no tables/images
    - content_score: achievements, metrics, action verbs, impact
    - format_score: clean layout, consistent formatting, length
    
    Return ONLY this JSON:
    {{
        "overall_score": 0-100,
        "ats_score": 0-100,
        "content_score": 0-100,
        "format_score": 0-100,
        "sections": {{
            "experience": 0-100,
            "skills": 0-100,
            "summary": 0-100,
            "education": 0-100
        }},
        "summary": "2-3 sentence honest feedback mentioning specific strengths and weaknesses"
    }}
    Resume: {resume_text}
    """
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    result = parse_json(response.text)
    result["resume_text"] = resume_text
    return result

def match_jd(resume_text: str, jd_text: str) -> dict:
    prompt = f"""
    Compare this resume with the job description accurately.
    Return ONLY a JSON object:
    {{
        "match_percentage": 0-100,
        "matched_skills": ["skill1", "skill2"],
        "missing_skills": ["skill1", "skill2"],
        "verdict": "one line honest summary"
    }}
    Resume: {resume_text}
    Job Description: {jd_text}
    """
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    return parse_json(response.text)

def get_suggestions(resume_text: str) -> dict:
    prompt = f"""
    You are an expert resume coach.
    Review this resume and return ONLY a JSON object:
    {{
        "suggestions": [
            {{
                "section": "Summary/Experience/Skills/Education",
                "issue": "specific weak point",
                "suggestion": "exact improvement",
                "example": "rewritten example"
            }}
        ]
    }}
    Resume: {resume_text}
    """
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    return parse_json(response.text)

def generate_questions(role: str, resume_text: str) -> dict:
    prompt = f"""
    You are a senior interviewer at a top tech company.
    Generate exactly 10 interview questions for a {role} candidate.
    Base questions on their resume. Mix technical and behavioral.
    Return ONLY a JSON object:
    {{
        "questions": [
            {{
                "question": "question text",
                "type": "Technical/Behavioral",
                "difficulty": "Easy/Medium/Hard"
            }}
        ]
    }}
    Resume: {resume_text}
    """
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    return parse_json(response.text)

def evaluate_answer(question: str, answer: str, role: str) -> dict:
    prompt = f"""
    Evaluate this interview answer for a {role} position.
    Question: {question}
    Answer: {answer}
    Return ONLY a JSON object:
    {{
        "score": 0-10,
        "feedback": "what was good",
        "improvement": "what to improve",
        "ideal_answer": "brief ideal response"
    }}
    """
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    return parse_json(response.text)