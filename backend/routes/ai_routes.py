from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List, Dict, Optional

from database import get_db
from models import Patient
from schemas import SymptomAnalysisRequest, SymptomAnalysisResponse, AISymptomData
from ai_patient_database import ai_patient_db
from utils import analyze_symptoms_ai

router = APIRouter(
    prefix="/ai-symptom-checker",
    tags=["AI Symptom Checker"]
)

def _get_follow_up_timeline(risk_level: str) -> str:
    \"\"\"Get follow-up timeline based on risk level\"\"\"
    if risk_level == "critical":
        return "Immediate follow-up required"
    elif risk_level == "high":
        return "Follow-up within 24 hours"
    elif risk_level == "moderate":
        return "Follow-up within 3-5 days"
    else:
        return "Follow-up as needed if symptoms persist"

def _identify_red_flags(symptoms: List[str]) -> List[str]:
    \"\"\"Identify red flag symptoms requiring urgent attention\"\"\"
    red_flag_symptoms = [
        "chest pain", "shortness of breath", "severe headache", "confusion",
        "vision changes", "uncontrolled bleeding", "seizures"
    ]
    return [symptom for symptom in symptoms if symptom.lower() in red_flag_symptoms]

@router.post("/analyze", response_model=SymptomAnalysisResponse)
def analyze_symptoms_with_ai(
    request: AISymptomData,
    db: Session = Depends(get_db)
):
    \"\"\"
    Analyzes patient symptoms using the AI patient database and returns health insights.
    \"\"\"
    try:
        ai_result = ai_patient_db.get_ai_recommendations(
            symptoms=request.symptoms,
            symptom_description=request.symptom_description,
            patient_age=request.patient_age,
            patient_gender=request.patient_gender
        )

        ai_insights = {
            "symptom_summary": f"The patient presents with {', '.join(request.symptoms)}.",
            "contextual_analysis": "Based on our database, these symptoms are commonly associated with " + \
                                 f"{', '.join(ai_result['possible_conditions'])}.",
            "follow_up_timeline": _get_follow_up_timeline(ai_result["risk_level"]),
            "red_flags": _identify_red_flags(request.symptoms)
        }

        return SymptomAnalysisResponse(
            risk_level=ai_result["risk_level"],
            possible_conditions=ai_result["possible_conditions"],
            recommendations=ai_result["recommendations"],
            similar_cases=ai_result["similar_cases"],
            confidence=ai_result["confidence"],
            emergency_required=ai_result["emergency_required"],
            ai_insights=ai_insights
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")
