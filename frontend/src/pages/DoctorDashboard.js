import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../App';
import InteractiveCard from '../components/InteractiveCard';
import LoadingSpinner from '../components/LoadingSpinner';
import DoctorAvailabilityStatus from '../components/DoctorAvailabilityStatus';
import axios from 'axios';

const DoctorDashboard = () => {
  const { user } = useContext(AuthContext);
  const [dashboardData, setDashboardData] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('queue');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [queueRes, patientsRes, scheduleRes] = await Promise.allSettled([
        axios.get(`/doctors/${user.id}/queue`),
        axios.get(`/doctors/${user.id}/patients`),
        axios.get(`/doctors/${user.id}/schedule`)
      ]);

      setDashboardData({
        queue: queueRes.status === 'fulfilled' ? queueRes.value.data : [],
        patients: patientsRes.status === 'fulfilled' ? patientsRes.value.data : [],
        schedule: scheduleRes.status === 'fulfilled' ? scheduleRes.value.data : {}
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePatientCall = async (patientId) => {
    try {
      await axios.post(`/consultations/start`, { patient_id: patientId });
      // Refresh queue data
      fetchDashboardData();
    } catch (error) {
      console.error('Failed to start consultation:', error);
      alert('Failed to start consultation');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading doctor dashboard..." />;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">👨‍⚕️ Doctor Dashboard</h1>
        <p className="page-subtitle">Manage consultations and patient care</p>
      </div>

      {/* Doctor Status Widget */}
      <div style={{ marginBottom: '2rem' }}>
        <DoctorAvailabilityStatus 
          doctorId={user.id} 
          currentStatus={user.availability_status || 'offline'} 
        />
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        {[
          { id: 'queue', label: 'Patient Queue', icon: '⏱️' },
          { id: 'active', label: 'Active Consultations', icon: '🩺' },
          { id: 'history', label: 'Patient History', icon: '📋' },
          { id: 'schedule', label: 'Schedule', icon: '📅' }
        ].map(tab => (
          <button
            key={tab.id}
            className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'queue' && <QueueTab data={dashboardData.queue} onPatientCall={handlePatientCall} />}
      {activeTab === 'active' && <ActiveConsultationsTab />}
      {activeTab === 'history' && <PatientHistoryTab data={dashboardData.patients} />}
      {activeTab === 'schedule' && <ScheduleTab data={dashboardData.schedule} />}
    </div>
  );
};

const QueueTab = ({ data, onPatientCall }) => (
  <div>
    <div className="section-title">
      <h3>Waiting Patients ({data.length})</h3>
    </div>

    {data.length === 0 ? (
      <div className="empty-state">
        <div className="empty-illustration">😴</div>
        <h3>No patients in queue</h3>
        <p>Take a break! No patients are currently waiting for consultation.</p>
      </div>
    ) : (
      <div className="queue-list">
        {data.map((patient, index) => (
          <InteractiveCard
            key={patient.id}
            className="patient-queue-card"
          >
            <div className="patient-queue-info">
              <div className="patient-details">
                <h4>{patient.name}</h4>
                <p className="patient-meta">
                  Age: {patient.age} • {patient.gender} • {patient.village}
                </p>
                <div className="symptoms">
                  <strong>Symptoms:</strong> {patient.symptoms}
                </div>
                <div className="urgency-indicator">
                  <span className={`urgency-badge urgency-${patient.urgency}`}>
                    {patient.urgency} Priority
                  </span>
                  <span className="wait-time">
                    Waiting: {patient.wait_time} minutes
                  </span>
                </div>
              </div>
              <div className="patient-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => onPatientCall(patient.id)}
                >
                  📞 Start Consultation
                </button>
                <button className="btn btn-outline btn-sm">
                  📋 View History
                </button>
              </div>
            </div>
          </InteractiveCard>
        ))}
      </div>
    )}
  </div>
);

const ActiveConsultationsTab = () => {
  const [activeConsultations, setActiveConsultations] = useState([]);

  useEffect(() => {
    fetchActiveConsultations();
  }, []);

  const fetchActiveConsultations = async () => {
    try {
      const response = await axios.get('/consultations/active');
      setActiveConsultations(response.data);
    } catch (error) {
      console.error('Failed to fetch active consultations:', error);
    }
  };

  const endConsultation = async (consultationId) => {
    try {
      await axios.post(`/consultations/${consultationId}/end`);
      fetchActiveConsultations();
    } catch (error) {
      console.error('Failed to end consultation:', error);
    }
  };

  return (
    <div>
      <div className="section-title">
        <h3>Active Consultations ({activeConsultations.length})</h3>
      </div>

      {activeConsultations.length === 0 ? (
        <div className="empty-state">
          <div className="empty-illustration">💬</div>
          <h3>No active consultations</h3>
          <p>Start a consultation from the patient queue.</p>
        </div>
      ) : (
        <div className="consultations-grid">
          {activeConsultations.map(consultation => (
            <InteractiveCard key={consultation.id} className="consultation-card">
              <div className="consultation-header">
                <h4>{consultation.patient_name}</h4>
                <span className="consultation-duration">
                  {consultation.duration} minutes
                </span>
              </div>
              <div className="consultation-details">
                <p><strong>Symptoms:</strong> {consultation.symptoms}</p>
                <p><strong>Started:</strong> {new Date(consultation.started_at).toLocaleTimeString()}</p>
              </div>
              <div className="consultation-actions">
                <button
                  className="btn btn-success"
                  onClick={() => endConsultation(consultation.id)}
                >
                  ✅ Complete Consultation
                </button>
                <button className="btn btn-outline">
                  📝 Add Notes
                </button>
              </div>
            </InteractiveCard>
          ))}
        </div>
      )}
    </div>
  );
};

const PatientHistoryTab = ({ data }) => (
  <div>
    <div className="section-title">
      <h3>Recent Patients</h3>
    </div>

    <div className="patients-grid">
      {data.map(patient => (
        <InteractiveCard key={patient.id} className="patient-history-card">
          <div className="patient-info">
            <h4>{patient.name}</h4>
            <p className="patient-meta">
              Last visit: {new Date(patient.last_consultation).toLocaleDateString()}
            </p>
            <div className="consultation-summary">
              <p><strong>Last diagnosis:</strong> {patient.last_diagnosis}</p>
              <p><strong>Prescribed:</strong> {patient.last_prescription}</p>
            </div>
          </div>
          <div className="patient-stats">
            <div className="stat">
              <span className="stat-value">{patient.total_consultations}</span>
              <span className="stat-label">Total Visits</span>
            </div>
            <div className="stat">
              <span className="stat-value">{patient.health_score}</span>
              <span className="stat-label">Health Score</span>
            </div>
          </div>
        </InteractiveCard>
      ))}
    </div>
  </div>
);

const ScheduleTab = ({ data }) => (
  <div>
    <div className="section-title">
      <h3>Today's Schedule</h3>
    </div>

    <InteractiveCard title="Working Hours" className="schedule-card">
      <div className="schedule-info">
        <div className="schedule-item">
          <span className="schedule-label">Start Time:</span>
          <span className="schedule-value">{data.start_time || '9:00 AM'}</span>
        </div>
        <div className="schedule-item">
          <span className="schedule-label">End Time:</span>
          <span className="schedule-value">{data.end_time || '5:00 PM'}</span>
        </div>
        <div className="schedule-item">
          <span className="schedule-label">Break Time:</span>
          <span className="schedule-value">{data.break_time || '1:00 PM - 2:00 PM'}</span>
        </div>
        <div className="schedule-item">
          <span className="schedule-label">Specialization:</span>
          <span className="schedule-value">{data.specialization || 'General Medicine'}</span>
        </div>
      </div>
      
      <div className="schedule-actions">
        <button className="btn btn-outline">
          📅 Update Schedule
        </button>
        <button className="btn btn-outline">
          🚫 Mark Unavailable
        </button>
      </div>
    </InteractiveCard>

    <InteractiveCard title="Statistics" className="stats-card">
      <div className="stats-grid">
        <div className="stat-item">
          <span className="stat-number">{data.consultations_today || 0}</span>
          <span className="stat-description">Consultations Today</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{data.avg_consultation_time || 0}m</span>
          <span className="stat-description">Avg Consultation Time</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{data.patient_satisfaction || 0}%</span>
          <span className="stat-description">Patient Satisfaction</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{data.total_patients_helped || 0}</span>
          <span className="stat-description">Total Patients Helped</span>
        </div>
      </div>
    </InteractiveCard>
  </div>
);

export default DoctorDashboard;
