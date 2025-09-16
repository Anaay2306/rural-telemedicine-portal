import React, { useState, useContext } from 'react';
import { AuthContext } from '../App';
import InteractiveCard from '../components/InteractiveCard';
import LoadingSpinner from '../components/LoadingSpinner';
import axios from 'axios';

const AISymptomChecker = () => {
  const { user } = useContext(AuthContext);
  const [symptoms, setSymptoms] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [duration, setDuration] = useState('');
  const [severity, setSeverity] = useState('moderate');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [similarCases, setSimilarCases] = useState([]);
  const [aiInsights, setAiInsights] = useState(null);
  const [selectedCase, setSelectedCase] = useState(null);

  const commonSymptoms = [
    'fever', 'headache', 'cough', 'sore_throat', 'fatigue', 'nausea',
    'vomiting', 'diarrhea', 'stomach_pain', 'chest_pain', 'shortness_of_breath',
    'dizziness', 'joint_pain', 'body_ache', 'skin_rash', 'weight_loss',
    'night_sweats', 'frequent_urination', 'excessive_thirst', 'blurred_vision',
    'memory_loss', 'confusion', 'anxiety', 'palpitations', 'wheezing',
    'neck_stiffness', 'sensitivity_to_light', 'morning_stiffness', 'swelling'
  ];

  const symptomLabels = {
    'fever': 'Fever',
    'headache': 'Headache', 
    'cough': 'Cough',
    'sore_throat': 'Sore Throat',
    'fatigue': 'Fatigue',
    'nausea': 'Nausea',
    'vomiting': 'Vomiting',
    'diarrhea': 'Diarrhea',
    'stomach_pain': 'Stomach Pain',
    'chest_pain': 'Chest Pain',
    'shortness_of_breath': 'Shortness of Breath',
    'dizziness': 'Dizziness',
    'joint_pain': 'Joint Pain',
    'body_ache': 'Body Ache',
    'skin_rash': 'Skin Rash',
    'weight_loss': 'Weight Loss',
    'night_sweats': 'Night Sweats',
    'frequent_urination': 'Frequent Urination',
    'excessive_thirst': 'Excessive Thirst',
    'blurred_vision': 'Blurred Vision',
    'memory_loss': 'Memory Loss',
    'confusion': 'Confusion',
    'anxiety': 'Anxiety',
    'palpitations': 'Palpitations',
    'wheezing': 'Wheezing',
    'neck_stiffness': 'Neck Stiffness',
    'sensitivity_to_light': 'Light Sensitivity',
    'morning_stiffness': 'Morning Stiffness',
    'swelling': 'Swelling'
  };

  const toggleSymptom = (symptom) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptom) 
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const analyzeSymptoms = async () => {
    if (selectedSymptoms.length === 0 && !symptoms.trim()) {
      alert('Please select or describe your symptoms');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/ai-symptom/analyze-symptoms', {
        symptoms: selectedSymptoms,
        symptom_description: symptoms,
        patient_age: parseInt(age) || user?.age,
        patient_gender: gender || user?.gender,
        severity: severity
      });

      setAnalysis({
        risk_level: response.data.risk_level,
        possible_conditions: response.data.possible_conditions,
        emergency_required: response.data.emergency_required,
        confidence: response.data.confidence
      });
      setRecommendations(response.data.recommendations);
      setSimilarCases(response.data.similar_cases);
      setAiInsights(response.data.ai_insights);
    } catch (error) {
      console.error('Error analyzing symptoms:', error);
      alert('Failed to analyze symptoms. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const viewCaseDetails = (caseData) => {
    setSelectedCase(caseData);
  };

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'low': return '#38a169';
      case 'moderate': return '#d69e2e';
      case 'high': return '#e53e3e';
      case 'critical': return '#9b2c2c';
      default: return '#4a5568';
    }
  };

  const getEmergencyActions = (caseData) => {
    const emergencyActions = {
      "Hypertensive Crisis": [
        "Sit upright, do not lie down",
        "Loosen tight clothing around neck",
        "Take prescribed blood pressure medication if available",
        "Avoid sudden movements",
        "Monitor breathing - call 108 if difficulty breathing"
      ],
      "Suspected Meningitis": [
        "Keep patient in dark, quiet room",
        "Do not give any food or water",
        "Monitor temperature - use cool cloth on forehead",
        "Keep patient still and comfortable",
        "Prepare for immediate hospital transport"
      ],
      "Acute Meningitis": [
        "Immediate isolation from others",
        "Keep patient lying flat",
        "Monitor consciousness level",
        "Do not give medications without doctor approval",
        "Call ambulance immediately - this is life-threatening"
      ],
      "Pulmonary Tuberculosis": [
        "Isolate patient in well-ventilated room",
        "Patient should wear mask if available",
        "Ensure good nutrition and rest",
        "Monitor weight and appetite",
        "Start prescribed anti-TB medication immediately"
      ],
      "Type 2 Diabetes Mellitus": [
        "Check blood sugar if glucometer available",
        "Give small amount of water if conscious",
        "Do not give sugar unless blood sugar is very low",
        "Monitor for confusion or unconsciousness",
        "Keep patient comfortable and calm"
      ],
      "Viral Fever": [
        "Take paracetamol for fever (500mg twice daily)",
        "Drink plenty of fluids - water, ORS, coconut water",
        "Complete bed rest for faster recovery",
        "Use cold compress on forehead for headache",
        "Monitor temperature every 4 hours"
      ],
      "Gastroenteritis": [
        "Start ORS solution immediately to prevent dehydration",
        "Avoid solid food for 24 hours",
        "Take small sips of water frequently",
        "Rest in comfortable position",
        "Monitor for signs of severe dehydration"
      ]
    };

    return emergencyActions[caseData.diagnosis] || [
      "Keep patient comfortable and calm",
      "Monitor vital signs if possible",
      "Do not give any medications without medical advice",
      "Prepare for immediate medical consultation",
      "Call emergency services if condition worsens"
    ];
  };

  const getEmergencyQuote = (caseData) => {
    const emergencyQuotes = {
      "Hypertensive Crisis": "In hypertensive crisis, immediate blood pressure control is vital. Keep patient upright and calm while arranging emergency transport.",
      "Suspected Meningitis": "Meningitis is a medical emergency. Every minute counts - get to hospital immediately while keeping patient comfortable.",
      "Acute Meningitis": "This is life-threatening. Start IV antibiotics immediately and arrange ICU admission. Time is critical for good outcomes.",
      "Pulmonary Tuberculosis": "TB requires immediate isolation and treatment. Start DOTS therapy without delay to prevent spread and complications.",
      "Type 2 Diabetes Mellitus": "Diabetic emergencies can be fatal. Monitor consciousness and breathing while arranging immediate medical care.",
      "Viral Fever": "For viral fever, symptomatic treatment and rest are key. Most patients recover in 5-7 days with proper care.",
      "Gastroenteritis": "Hydration is the most important treatment. Prevent dehydration while the body fights the infection."
    };

    return emergencyQuotes[caseData.diagnosis] || "This condition requires immediate medical attention. Do not delay seeking professional help.";
  };

  const getSeverityOptions = () => [
    { value: 'mild', label: 'Mild - Minor discomfort' },
    { value: 'moderate', label: 'Moderate - Noticeable symptoms' },
    { value: 'severe', label: 'Severe - Significant impact' }
  ];

  const requestEmergencyHelp = async () => {
    try {
      await axios.post('/emergency/request', {
        symptoms: [...selectedSymptoms, symptoms].filter(Boolean).join(', '),
        severity: 'emergency',
        location: 'Patient location needed'
      });
      alert('Emergency request sent! Help is on the way.');
    } catch (error) {
      console.error('Error requesting emergency help:', error);
      alert('Failed to send emergency request');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Analyzing your symptoms..." />;
  }

  return (
    <div className="container">
      <div className="main-content">
        <h1 className="page-title">AI Symptom Checker</h1>
        <p className="page-subtitle">Get AI-powered health insights based on your symptoms</p>

        {!analysis ? (
          <div className="symptom-input-section fade-in">
            <InteractiveCard
              title="Describe Your Symptoms"
              subtitle="Select common symptoms or describe in detail"
            >
              <div className="form-group">
                <label className="form-label">Common Symptoms</label>
                <div className="symptoms-grid">
                  {commonSymptoms.map(symptom => (
                    <button
                      key={symptom}
                      className={`symptom-tag ${selectedSymptoms.includes(symptom) ? 'selected' : ''}`}
                      onClick={() => toggleSymptom(symptom)}
                    >
                      {symptomLabels[symptom]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Additional Symptoms</label>
                <textarea
                  className="form-control"
                  rows="4"
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Describe any other symptoms or provide more details..."
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Duration</label>
                  <select
                    className="form-control form-select"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  >
                    <option value="">Select duration</option>
                    <option value="less_than_day">Less than a day</option>
                    <option value="1-3_days">1-3 days</option>
                    <option value="4-7_days">4-7 days</option>
                    <option value="1-2_weeks">1-2 weeks</option>
                    <option value="more_than_2_weeks">More than 2 weeks</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Severity</label>
                  <select
                    className="form-control form-select"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                  >
                    {getSeverityOptions().map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Age</label>
                  <input
                    type="number"
                    className="form-control"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder={user?.age || "Enter age"}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select
                    className="form-control form-select"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="action-buttons">
                <button
                  className="btn btn-primary btn-large"
                  onClick={analyzeSymptoms}
                >
                  Analyze Symptoms
                </button>
                
                {severity === 'emergency' && (
                  <button
                    className="btn btn-danger btn-large emergency-btn"
                    onClick={requestEmergencyHelp}
                  >
                    🚨 Request Emergency Help
                  </button>
                )}
              </div>
            </InteractiveCard>
          </div>
        ) : (
          <div className="analysis-results fade-in">
            {/* Risk Assessment */}
            <InteractiveCard
              title="🎯 AI Risk Assessment"
              subtitle={`Confidence: ${Math.round(analysis.confidence * 100)}%`}
              className="analysis-card"
            >
              <div className="risk-assessment">
                <div 
                  className="risk-level"
                  style={{ 
                    backgroundColor: getRiskColor(analysis.risk_level),
                    color: 'white',
                    padding: '1rem',
                    borderRadius: '8px',
                    textAlign: 'center',
                    marginBottom: '1rem'
                  }}
                >
                  <h3 style={{ margin: 0 }}>{analysis.risk_level.toUpperCase()} RISK</h3>
                </div>

                {analysis.emergency_required && (
                  <div className="emergency-alert">
                    <h4 style={{ color: '#e53e3e' }}>⚠️ Emergency Attention Required</h4>
                    <button
                      className="btn btn-danger btn-large"
                      onClick={requestEmergencyHelp}
                    >
                      🚨 Request Emergency Help
                    </button>
                  </div>
                )}

                <div className="possible-conditions">
                  <h4>Possible Conditions:</h4>
                  <div className="conditions-list">
                    {analysis.possible_conditions.map((condition, index) => (
                      <div key={index} className="condition-item">
                        <span>{condition}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </InteractiveCard>

            {/* AI Insights */}
            {aiInsights && (
              <InteractiveCard
                title="🧠 AI Analysis Insights"
                subtitle="How our AI analyzed your symptoms"
              >
                <div className="ai-insights">
                  <div className="insight-item">
                    <strong>Analysis Method:</strong> {aiInsights.analysis_method}
                  </div>
                  <div className="insight-item">
                    <strong>Cases Analyzed:</strong> {aiInsights.database_cases_analyzed} real patient cases
                  </div>
                  <div className="insight-item">
                    <strong>Confidence Level:</strong> {aiInsights.confidence_explanation}
                  </div>
                  <div className="insight-item">
                    <strong>Follow-up Timeline:</strong> {aiInsights.follow_up_timeline}
                  </div>
                  
                  {aiInsights.red_flags && aiInsights.red_flags.length > 0 && (
                    <div className="red-flags">
                      <h4 style={{ color: '#e53e3e' }}>⚠️ Important Warning Signs:</h4>
                      <ul>
                        {aiInsights.red_flags.map((flag, index) => (
                          <li key={index} style={{ color: '#e53e3e' }}>{flag}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {aiInsights.risk_factors && aiInsights.risk_factors.length > 0 && (
                    <div className="risk-factors">
                      <h4>Risk Factors:</h4>
                      <ul>
                        {aiInsights.risk_factors.map((factor, index) => (
                          <li key={index}>{factor}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </InteractiveCard>
            )}

            {/* Temporary Emergency Fixes */}
            {(analysis.risk_level === 'high' || analysis.risk_level === 'critical') && similarCases.length > 0 && (
              <InteractiveCard
                title="🚑 Immediate Temporary Measures"
                subtitle="Emergency actions based on similar cases - SEEK MEDICAL HELP IMMEDIATELY"
                className="emergency-fixes-card"
              >
                <div className="emergency-fixes">
                  <div className="warning-banner">
                    <h4>⚠️ THESE ARE TEMPORARY MEASURES ONLY - GET PROFESSIONAL HELP NOW</h4>
                  </div>
                  
                  {similarCases.slice(0, 2).map((caseData, index) => (
                    <div key={index} className="emergency-case">
                      <h5>Based on Case #{caseData.case_id} ({Math.round(caseData.similarity_score * 100)}% match)</h5>
                      <div className="immediate-actions">
                        <h6>Immediate Actions:</h6>
                        <ul>
                          {getEmergencyActions(caseData).map((action, actionIndex) => (
                            <li key={actionIndex} className="emergency-action">{action}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="doctor-emergency-quote">
                        <blockquote>
                          <strong>Emergency Protocol:</strong> "{getEmergencyQuote(caseData)}"
                          <cite>- {caseData.doctor_name}</cite>
                        </blockquote>
                      </div>
                    </div>
                  ))}
                  
                  <div className="emergency-contacts">
                    <h5>Emergency Contacts:</h5>
                    <div className="contact-buttons">
                      <button className="btn btn-danger" onClick={() => window.open('tel:108')}>
                        📞 Call 108 (Ambulance)
                      </button>
                      <button className="btn btn-danger" onClick={requestEmergencyHelp}>
                        🚨 Alert Local Doctor
                      </button>
                    </div>
                  </div>
                </div>
              </InteractiveCard>
            )}

            {/* Recommendations */}
            <InteractiveCard
              title="💡 AI Recommendations"
              subtitle="Based on similar patient cases"
            >
              <div className="recommendations-list">
                {recommendations.map((rec, index) => (
                  <div key={index} className="recommendation-item">
                    <div className="rec-icon">💊</div>
                    <div className="rec-content">
                      <p>{rec}</p>
                    </div>
                  </div>
                ))}
              </div>
            </InteractiveCard>

            {/* Similar Cases */}
            {similarCases.length > 0 && (
              <InteractiveCard
                title="📋 Similar Patient Cases"
                subtitle="Real cases from our database with similar symptoms"
              >
                <div className="similar-cases">
                  {similarCases.map((caseData, index) => (
                    <div key={index} className="case-card">
                      <div className="case-header">
                        <h4>Case #{caseData.case_id}</h4>
                        <span className="similarity-score">
                          {Math.round(caseData.similarity_score * 100)}% match
                        </span>
                      </div>
                      
                      <div className="case-details">
                        <p><strong>Patient:</strong> {caseData.patient_age}yr {caseData.patient_gender} from {caseData.village}</p>
                        <p><strong>Symptoms:</strong> {caseData.symptom_description}</p>
                        <p><strong>Diagnosis:</strong> {caseData.diagnosis}</p>
                        <p><strong>Treatment:</strong> {caseData.treatment}</p>
                        <p><strong>Recovery Time:</strong> {caseData.recovery_time}</p>
                      </div>

                      <div className="doctor-quote">
                        <h5>👨‍⚕️ Doctor's Quote:</h5>
                        <blockquote>
                          "{caseData.doctor_quote}"
                          <cite>- {caseData.doctor_name}, {new Date(caseData.consultation_date).toLocaleDateString()}</cite>
                        </blockquote>
                      </div>

                      <div className="case-meta">
                        <span className={`severity-badge severity-${caseData.severity}`}>
                          {caseData.severity} severity
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </InteractiveCard>
            )}

            {/* Action Buttons */}
            <div className="analysis-actions">
              <button
                className="btn btn-outline"
                onClick={() => {
                  setAnalysis(null);
                  setRecommendations([]);
                  setSimilarCases([]);
                  setAiInsights(null);
                  setSelectedCase(null);
                  setSelectedSymptoms([]);
                  setSymptoms('');
                }}
              >
                🔄 New Analysis
              </button>
              <button
                className="btn btn-primary"
                onClick={() => window.location.href = '/consultation'}
              >
                👨‍⚕️ Book Consultation
              </button>
            </div>

            {/* Disclaimer */}
            <div className="disclaimer">
              <p>
                <strong>Medical Disclaimer:</strong> This AI analysis is based on similar patient cases and should not replace professional medical advice. 
                Always consult with a qualified healthcare provider for proper diagnosis and treatment. 
                In case of emergency, contact emergency services immediately.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AISymptomChecker;
