import React, { useState, useContext } from 'react';
import { AuthContext } from '../App';
import Card, { CardHeader, CardTitle, CardSubtitle } from '../components/Card';
import axios from 'axios';

const SymptomChecker = () => {
  const { user } = useContext(AuthContext);
  const [symptoms, setSymptoms] = useState(['']);
  const [duration, setDuration] = useState('');
  const [severity, setSeverity] = useState(1);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [patientId, setPatientId] = useState('');

  const addSymptom = () => {
    setSymptoms([...symptoms, '']);
  };

  const removeSymptom = (index) => {
    if (symptoms.length > 1) {
      setSymptoms(symptoms.filter((_, i) => i !== index));
    }
  };

  const updateSymptom = (index, value) => {
    const newSymptoms = [...symptoms];
    newSymptoms[index] = value;
    setSymptoms(newSymptoms);
  };

  const analyzeSymptoms = async (e) => {
    e.preventDefault();
    
    const validSymptoms = symptoms.filter(s => s.trim() !== '');
    if (validSymptoms.length === 0) {
      alert('Please enter at least one symptom');
      return;
    }

    setLoading(true);
    try {
      const requestData = {
        patient_id: user?.role === 'patient' ? 
          parseInt(localStorage.getItem('patientId')) : 
          parseInt(patientId),
        symptoms: validSymptoms,
        duration,
        severity
      };

      const response = await axios.post('/ai/analyze-symptoms', requestData);
      setAnalysis(response.data);
    } catch (error) {
      console.error('Failed to analyze symptoms:', error);
      alert('Failed to analyze symptoms. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyColor = (level) => {
    switch (level) {
      case 4: return '#dc3545';
      case 3: return '#fd7e14';
      case 2: return '#ffc107';
      default: return '#28a745';
    }
  };

  const getUrgencyText = (level) => {
    switch (level) {
      case 4: return 'Emergency - Seek immediate care';
      case 3: return 'Urgent - See doctor within 24 hours';
      case 2: return 'Moderate - Schedule appointment soon';
      default: return 'Low - Monitor symptoms';
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1>AI Symptom Checker</h1>
        <p>Get preliminary health insights based on your symptoms</p>
        <div className="alert alert-info">
          <strong>Disclaimer:</strong> This tool provides general health information only. 
          Always consult with a healthcare professional for proper medical diagnosis and treatment.
        </div>
      </div>

      <div className="grid grid-2">
        {/* Symptom Input Form */}
        <Card>
          <CardHeader>
            <CardTitle>Describe Your Symptoms</CardTitle>
            <CardSubtitle>Enter your symptoms for AI analysis</CardSubtitle>
          </CardHeader>
          
          <form onSubmit={analyzeSymptoms}>
            {user?.role !== 'patient' && (
              <div className="form-group">
                <label className="form-label">Patient ID *</label>
                <input
                  type="number"
                  className="form-control"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  placeholder="Enter patient ID"
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Symptoms *</label>
              {symptoms.map((symptom, index) => (
                <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <input
                    type="text"
                    className="form-control"
                    value={symptom}
                    onChange={(e) => updateSymptom(index, e.target.value)}
                    placeholder={`Symptom ${index + 1}`}
                  />
                  {symptoms.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSymptom(index)}
                      className="btn btn-danger"
                      style={{ padding: '0.5rem' }}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addSymptom}
                className="btn btn-outline"
                style={{ marginTop: '0.5rem' }}
              >
                + Add Another Symptom
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Duration</label>
              <select
                className="form-control form-select"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              >
                <option value="">Select duration</option>
                <option value="less-than-1-day">Less than 1 day</option>
                <option value="1-3-days">1-3 days</option>
                <option value="4-7-days">4-7 days</option>
                <option value="1-2-weeks">1-2 weeks</option>
                <option value="more-than-2-weeks">More than 2 weeks</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Severity Level</label>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={severity}
                  onChange={(e) => setSeverity(parseInt(e.target.value))}
                  style={{ flex: 1 }}
                />
                <span style={{ minWidth: '100px' }}>
                  {severity === 1 ? 'Mild' :
                   severity === 2 ? 'Moderate' :
                   severity === 3 ? 'Concerning' :
                   severity === 4 ? 'Severe' : 'Critical'}
                </span>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%' }}
            >
              {loading ? 'Analyzing...' : 'Analyze Symptoms'}
            </button>
          </form>
        </Card>

        {/* Analysis Results */}
        <Card>
          <CardHeader>
            <CardTitle>Analysis Results</CardTitle>
            <CardSubtitle>AI-powered health insights</CardSubtitle>
          </CardHeader>
          
          {loading && (
            <div className="loading">
              <div className="spinner"></div>
              <p>Analyzing your symptoms...</p>
            </div>
          )}

          {!loading && !analysis && (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
              <h3>🔍</h3>
              <p>Enter your symptoms and click "Analyze" to get health insights</p>
            </div>
          )}

          {analysis && (
            <div>
              {/* Urgency Level */}
              <div style={{ 
                padding: '1rem', 
                borderRadius: '8px', 
                backgroundColor: getUrgencyColor(analysis.urgency_level) + '20',
                border: `2px solid ${getUrgencyColor(analysis.urgency_level)}`,
                marginBottom: '1.5rem'
              }}>
                <h4 style={{ color: getUrgencyColor(analysis.urgency_level), margin: 0 }}>
                  {getUrgencyText(analysis.urgency_level)}
                </h4>
              </div>

              {/* Possible Conditions */}
              {analysis.possible_conditions && analysis.possible_conditions.length > 0 && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <h4>Possible Conditions</h4>
                  {analysis.possible_conditions.map((condition, index) => (
                    <div key={index} style={{ 
                      padding: '0.75rem', 
                      backgroundColor: '#f8f9fa', 
                      borderRadius: '5px',
                      marginBottom: '0.5rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span>{condition.name}</span>
                      <span style={{ 
                        fontSize: '0.8rem', 
                        color: '#666',
                        backgroundColor: '#e9ecef',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '12px'
                      }}>
                        {Math.round(condition.probability * 100)}% match
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Recommended Actions */}
              {analysis.recommended_actions && analysis.recommended_actions.length > 0 && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <h4>Recommended Actions</h4>
                  <ul style={{ paddingLeft: '1.5rem' }}>
                    {analysis.recommended_actions.map((action, index) => (
                      <li key={index} style={{ marginBottom: '0.5rem' }}>
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Suggested Specialists */}
              {analysis.suggested_specialists && analysis.suggested_specialists.length > 0 && (
                <div>
                  <h4>Suggested Specialists</h4>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {analysis.suggested_specialists.map((specialist, index) => (
                      <span key={index} style={{
                        backgroundColor: '#667eea',
                        color: 'white',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '12px',
                        fontSize: '0.9rem'
                      }}>
                        {specialist}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                <button 
                  className="btn btn-primary"
                  onClick={() => window.location.href = '/consultation'}
                >
                  Book Consultation
                </button>
                {analysis.urgency_level >= 3 && (
                  <button 
                    className="btn btn-danger"
                    onClick={() => window.location.href = '/emergency'}
                  >
                    Emergency Help
                  </button>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Common Symptoms Quick Check */}
      <Card style={{ marginTop: '2rem' }}>
        <CardHeader>
          <CardTitle>Quick Symptom Check</CardTitle>
          <CardSubtitle>Click on common symptoms to add them quickly</CardSubtitle>
        </CardHeader>
        
        <div className="grid grid-4">
          {[
            'Fever', 'Headache', 'Cough', 'Sore throat',
            'Nausea', 'Vomiting', 'Diarrhea', 'Fatigue',
            'Chest pain', 'Shortness of breath', 'Dizziness', 'Abdominal pain'
          ].map((symptom) => (
            <button
              key={symptom}
              className="btn btn-outline"
              onClick={() => {
                if (!symptoms.includes(symptom)) {
                  const emptyIndex = symptoms.findIndex(s => s === '');
                  if (emptyIndex !== -1) {
                    updateSymptom(emptyIndex, symptom);
                  } else {
                    setSymptoms([...symptoms, symptom]);
                  }
                }
              }}
              style={{ margin: '0.25rem' }}
            >
              {symptom}
            </button>
          ))}
        </div>
      </Card>

      {/* Health Tips */}
      <Card style={{ marginTop: '2rem' }}>
        <CardHeader>
          <CardTitle>General Health Tips</CardTitle>
        </CardHeader>
        
        <div className="grid grid-2">
          <div>
            <h4>🚨 When to Seek Emergency Care</h4>
            <ul>
              <li>Severe chest pain or pressure</li>
              <li>Difficulty breathing or shortness of breath</li>
              <li>Severe bleeding that won't stop</li>
              <li>Loss of consciousness</li>
              <li>Severe allergic reactions</li>
              <li>Signs of stroke (face drooping, arm weakness, speech difficulty)</li>
            </ul>
          </div>
          
          <div>
            <h4>🏥 When to See a Doctor</h4>
            <ul>
              <li>Persistent fever over 3 days</li>
              <li>Severe or worsening symptoms</li>
              <li>Symptoms that interfere with daily activities</li>
              <li>Unusual or concerning changes in health</li>
              <li>Chronic conditions getting worse</li>
              <li>New symptoms with existing conditions</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SymptomChecker;
