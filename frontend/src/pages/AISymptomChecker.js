import React, { useState } from 'react';
import axios from 'axios';
import Card, { CardHeader, CardTitle, CardSubtitle } from '../../components/Card';
import InteractiveCard from '../../components/InteractiveCard';
import LoadingSpinner from '../../components/LoadingSpinner';

const AISymptomChecker = () => {
    const [symptoms, setSymptoms] = useState('');
    const [symptomDescription, setSymptomDescription] = useState('');
    const [patientAge, setPatientAge] = useState('');
    const [patientGender, setPatientGender] = useState('');
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const commonSymptoms = [
        "fever", "cough", "headache", "sore throat", "body ache", "fatigue",
        "stomach pain", "nausea", "vomiting", "diarrhea", "shortness of breath", "rash"
    ];

    const handleSymptomClick = (symptom) => {
        setSymptoms(prev => prev ? `${prev}, ${symptom}` : symptom);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setAnalysis(null);

        const symptomList = symptoms.split(',').map(s => s.trim()).filter(s => s);

        if (symptomList.length === 0) {
            setError("Please enter at least one symptom.");
            setLoading(false);
            return;
        }

        try {
            const response = await axios.post('/ai-symptom-checker/analyze', {
                symptoms: symptomList,
                symptom_description: symptomDescription,
                patient_age: patientAge ? parseInt(patientAge) : null,
                patient_gender: patientGender || null
            });
            setAnalysis(response.data);
        } catch (err) {
            setError(err.response?.data?.detail || "An error occurred during analysis.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ paddingTop: '2rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>AI-Powered Symptom Checker</h1>
                <p style={{ fontSize: '1.2rem', color: '#666' }}>
                    Get intelligent health insights based on a database of real patient cases.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Symptom Analysis Form</CardTitle>
                    <CardSubtitle>Enter your symptoms for our AI to analyze.</CardSubtitle>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-2" style={{ gap: '1.5rem' }}>
                        <div className="form-group">
                            <label className="form-label">Patient Age</label>
                            <input
                                type="number"
                                className="form-control"
                                value={patientAge}
                                onChange={e => setPatientAge(e.target.value)}
                                placeholder="e.g., 35"
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Patient Gender</label>
                            <select
                                className="form-control"
                                value={patientGender}
                                onChange={e => setPatientGender(e.target.value)}
                            >
                                <option value="">Select Gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </div>
                    <div className="form-group" style={{ marginTop: '1rem' }}>
                        <label className="form-label">Primary Symptoms *</label>
                        <input
                            type="text"
                            className="form-control"
                            value={symptoms}
                            onChange={e => setSymptoms(e.target.value)}
                            placeholder="e.g., fever, cough, headache"
                            required
                        />
                        <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {commonSymptoms.map(symptom => (
                                <button
                                    type="button"
                                    key={symptom}
                                    className="btn btn-outline"
                                    onClick={() => handleSymptomClick(symptom)}
                                    style={{ textTransform: 'capitalize', fontSize: '0.85rem' }}
                                >
                                    + {symptom}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="form-group" style={{ marginTop: '1rem' }}>
                        <label className="form-label">Detailed Description</label>
                        <textarea
                            className="form-control"
                            rows="4"
                            value={symptomDescription}
                            onChange={e => setSymptomDescription(e.target.value)}
                            placeholder="Describe your symptoms in more detail (optional)..."
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
                        {loading ? <LoadingSpinner /> : 'Analyze My Symptoms'}
                    </button>
                </form>
            </Card>

            {error && <div className="alert alert-danger" style={{ marginTop: '2rem' }}>{error}</div>}

            {loading && !analysis && (
                <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                    <LoadingSpinner />
                    <p style={{ fontSize: '1.2rem', color: '#555', marginTop: '1rem' }}>
                        Our AI is analyzing your symptoms against thousands of real cases...
                    </p>
                </div>
            )}

            {analysis && (
                <div style={{ marginTop: '3rem' }}>
                    <h2 style={{ textAlign: 'center', marginBottom: '2rem', fontWeight: 'bold' }}>AI Analysis Report</h2>

                    <div className="grid grid-3" style={{ gap: '2rem' }}>
                        <InteractiveCard
                            title="Risk Level"
                            value={analysis.risk_level}
                            confidence={analysis.confidence}
                            interactive
                        />
                        <Card>
                            <CardHeader>
                                <CardTitle>Possible Conditions</CardTitle>
                            </CardHeader>
                            <ul>
                                {analysis.possible_conditions.map((cond, i) => <li key={i}>{cond}</li>)}
                            </ul>
                        </Card>
                        <Card>
                             <CardHeader>
                                <CardTitle>AI Insights</CardTitle>
                            </CardHeader>
                            <p>{analysis.ai_insights.contextual_analysis}</p>
                            <p><strong>Follow-up:</strong> {analysis.ai_insights.follow_up_timeline}</p>
                            {analysis.ai_insights.red_flags.length > 0 && 
                                <p><strong>Red Flags Detected:</strong> {analysis.ai_insights.red_flags.join(', ')}</p>
                            }
                        </Card>
                    </div>

                    <Card style={{ marginTop: '2rem' }}>
                        <CardHeader>
                            <CardTitle>Recommendations</CardTitle>
                        </CardHeader>
                        <ul>
                            {analysis.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                        </ul>
                    </Card>

                    <h3 style={{ marginTop: '3rem', marginBottom: '1.5rem', fontWeight: 'bold' }}>Similar Patient Cases</h3>
                    <div className="grid grid-3" style={{ gap: '1.5rem' }}>
                        {analysis.similar_cases.map(pCase => (
                            <Card key={pCase.case_id}>
                                <CardHeader>
                                    <CardTitle>Case: {pCase.case_id}</CardTitle>
                                    <CardSubtitle>{pCase.diagnosis}</CardSubtitle>
                                </CardHeader>
                                <p>
                                    <strong>Symptoms:</strong> {pCase.symptoms.join(', ')}
                                </p>
                                <p>
                                    <strong>Treatment:</strong> {pCase.treatment}
                                </p>
                                <div style={{
                                    borderLeft: '4px solid #007bff',
                                    paddingLeft: '1rem',
                                    marginTop: '1rem',
                                    fontStyle: 'italic'
                                }}>
                                    <p>"{pCase.doctor_quote}"</p>
                                    <small>- Dr. {pCase.doctor_name}</small>
                                </div>
                                <div style={{
                                    marginTop: '1rem',
                                    fontSize: '0.85rem',
                                    color: '#666'
                                }}>
                                    Similarity Score: {pCase.similarity_score.toFixed(2)}
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AISymptomChecker;
