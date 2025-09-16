import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DoctorAvailabilityStatus = ({ doctorId, currentStatus = 'offline' }) => {
  const [status, setStatus] = useState(currentStatus);
  const [loading, setLoading] = useState(false);

  const statusOptions = [
    { value: 'available', label: 'Available', color: '#38a169', icon: '🟢' },
    { value: 'busy', label: 'Busy', color: '#d69e2e', icon: '🟡' },
    { value: 'break', label: 'On Break', color: '#3182ce', icon: '🔵' },
    { value: 'offline', label: 'Offline', color: '#e53e3e', icon: '🔴' }
  ];

  const updateStatus = async (newStatus) => {
    setLoading(true);
    try {
      await axios.put(`/doctors/${doctorId}/status`, { status: newStatus });
      setStatus(newStatus);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const currentStatusInfo = statusOptions.find(s => s.value === status);

  return (
    <div className="doctor-status-widget">
      <div className="current-status">
        <span className="status-icon">{currentStatusInfo?.icon}</span>
        <span className="status-text" style={{ color: currentStatusInfo?.color }}>
          {currentStatusInfo?.label}
        </span>
      </div>
      
      <div className="status-controls">
        {statusOptions.map((option) => (
          <button
            key={option.value}
            className={`status-btn ${status === option.value ? 'active' : ''}`}
            onClick={() => updateStatus(option.value)}
            disabled={loading}
            style={{ 
              borderColor: option.color,
              backgroundColor: status === option.value ? option.color : 'transparent',
              color: status === option.value ? 'white' : option.color
            }}
          >
            {option.icon} {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DoctorAvailabilityStatus;
