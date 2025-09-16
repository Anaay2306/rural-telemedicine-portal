import React, { useState } from 'react';

const InteractiveCard = ({ 
  title, 
  subtitle, 
  children, 
  onClick, 
  className = '', 
  hoverable = true,
  expandable = false 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleClick = () => {
    if (expandable) {
      setIsExpanded(!isExpanded);
    }
    if (onClick) {
      onClick();
    }
  };

  return (
    <div 
      className={`card interactive ${hoverable ? 'hoverable' : ''} ${className}`}
      onClick={handleClick}
      role={onClick || expandable ? 'button' : undefined}
      tabIndex={onClick || expandable ? 0 : undefined}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && (onClick || expandable)) {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <div className="card-header">
        <div>
          <h3 className="card-title">{title}</h3>
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
        {expandable && (
          <span className={`expand-icon ${isExpanded ? 'expanded' : ''}`}>
            ▼
          </span>
        )}
      </div>
      
      <div className={`card-content ${expandable && !isExpanded ? 'collapsed' : ''}`}>
        {children}
      </div>
    </div>
  );
};

export default InteractiveCard;
