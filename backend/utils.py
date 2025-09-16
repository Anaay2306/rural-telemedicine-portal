from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            return None
        return email
    except JWTError:
        return None

def calculate_wait_time(queue_position: int, avg_consultation_time: int = 15):
    """Calculate estimated wait time based on queue position"""
    return queue_position * avg_consultation_time

def prioritize_queue(symptoms: str, patient_age: int = None, medical_history: str = None):
    """Simple rule-based priority calculation"""
    priority = 1  # default low priority
    
    emergency_keywords = ["chest pain", "difficulty breathing", "severe bleeding", 
                         "unconscious", "heart attack", "stroke", "seizure"]
    high_priority_keywords = ["fever", "vomiting", "severe pain", "infection"]
    
    symptoms_lower = symptoms.lower()
    
    for keyword in emergency_keywords:
        if keyword in symptoms_lower:
            return 4  # emergency
    
    for keyword in high_priority_keywords:
        if keyword in symptoms_lower:
            priority = max(priority, 3)  # high priority
    
    # Age-based priority adjustment
    if patient_age and (patient_age > 65 or patient_age < 5):
        priority = max(priority, 2)  # medium priority for elderly and children
    
    return priority

def analyze_symptoms_ai(symptoms: list, patient_history: str = None):
    """Simple rule-based symptom analysis (placeholder for ML model)"""
    
    # Common symptom patterns
    symptom_patterns = {
        "fever": {
            "conditions": ["Common Cold", "Flu", "Viral Infection", "Bacterial Infection"],
            "specialists": ["General Medicine", "Internal Medicine"],
            "urgency": 2
        },
        "chest pain": {
            "conditions": ["Heart Attack", "Angina", "Acid Reflux", "Muscle Strain"],
            "specialists": ["Cardiology", "Emergency Medicine"],
            "urgency": 4
        },
        "headache": {
            "conditions": ["Tension Headache", "Migraine", "Sinusitis", "Hypertension"],
            "specialists": ["Neurology", "General Medicine"],
            "urgency": 2
        },
        "cough": {
            "conditions": ["Common Cold", "Bronchitis", "Pneumonia", "Asthma"],
            "specialists": ["Pulmonology", "General Medicine"],
            "urgency": 2
        },
        "abdominal pain": {
            "conditions": ["Gastritis", "Appendicitis", "Food Poisoning", "IBS"],
            "specialists": ["Gastroenterology", "General Surgery"],
            "urgency": 3
        }
    }
    
    possible_conditions = []
    recommended_actions = []
    urgency_level = 1
    suggested_specialists = set()
    
    for symptom in symptoms:
        symptom_lower = symptom.lower()
        for pattern, data in symptom_patterns.items():
            if pattern in symptom_lower:
                possible_conditions.extend(data["conditions"])
                suggested_specialists.update(data["specialists"])
                urgency_level = max(urgency_level, data["urgency"])
    
    # Remove duplicates and format
    possible_conditions = list(set(possible_conditions))
    suggested_specialists = list(suggested_specialists)
    
    # General recommendations based on urgency
    if urgency_level >= 4:
        recommended_actions = [
            "Seek immediate emergency care",
            "Call emergency services if symptoms worsen",
            "Do not delay treatment"
        ]
    elif urgency_level >= 3:
        recommended_actions = [
            "Schedule urgent consultation",
            "Monitor symptoms closely",
            "Seek medical attention within 24 hours"
        ]
    else:
        recommended_actions = [
            "Schedule routine consultation",
            "Rest and monitor symptoms",
            "Maintain hydration"
        ]
    
    return {
        "possible_conditions": [{"name": condition, "probability": 0.7} for condition in possible_conditions[:5]],
        "recommended_actions": recommended_actions,
        "urgency_level": urgency_level,
        "suggested_specialists": suggested_specialists
    }

def predict_medicine_demand(disease_name: str, affected_count: int, location: str):
    """Predict medicine demand during outbreaks"""
    
    # Basic medicine requirements for common diseases
    disease_medicine_map = {
        "flu": ["Paracetamol", "Cough Syrup", "Vitamin C"],
        "diarrhea": ["ORS", "Loperamide", "Zinc Tablets"],
        "malaria": ["Artemether", "Paracetamol", "ORS"],
        "dengue": ["Paracetamol", "ORS", "Platelet Rich Plasma"],
        "covid": ["Paracetamol", "Vitamin D", "Zinc", "Oxygen"]
    }
    
    base_medicines = disease_medicine_map.get(disease_name.lower(), ["Paracetamol", "Basic Antibiotics"])
    
    # Calculate demand multiplier based on affected count
    demand_multiplier = max(1, affected_count // 10)
    
    medicine_demand = {}
    for medicine in base_medicines:
        medicine_demand[medicine] = affected_count * demand_multiplier
    
    return medicine_demand
