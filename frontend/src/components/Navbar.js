import React, { useContext, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../App';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const getNavItems = () => {
    const commonItems = [
      { path: '/', label: 'Home', icon: '🏠' },
      { path: '/health-records', label: 'Records', icon: '📋' },
      { path: '/pharmacy', label: 'Pharmacy', icon: '💊' },
      { path: '/emergency', label: 'Emergency', icon: '🚨' }
    ];

    const roleSpecificItems = {
      patient: [
        { path: '/consultation', label: 'Consult', icon: '👨‍⚕️' },
        { path: '/symptom-checker', label: 'Symptoms', icon: '🔍' },
        { path: '/ai-symptom-checker', label: 'AI Check', icon: '🤖' }
      ],
      doctor: [
        { path: '/consultation', label: 'Queue', icon: '👥' }
      ],
      admin: [
        { path: '/admin', label: 'Dashboard', icon: '📊' }
      ],
      gov_official: [
        { path: '/admin', label: 'Analytics', icon: '📈' }
      ]
    };

    return [...commonItems, ...(roleSpecificItems[user?.role] || [])];
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand" onClick={closeMobileMenu}>
          <span>🏥</span>
          <span>Rural Health</span>
        </Link>
        
        {/* Mobile menu button */}
        <button 
          className="mobile-menu-btn"
          onClick={toggleMobileMenu}
          aria-label="Toggle navigation menu"
        >
          <span className={`hamburger ${isMobileMenuOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>
        
        <div className={`navbar-nav-container ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          <ul className="navbar-nav">
            {getNavItems().map((item) => (
              <li key={item.path}>
                <Link 
                  to={item.path} 
                  className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                  onClick={closeMobileMenu}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-text">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          
          <div className="navbar-user">
            {user && (
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-role">{user.role}</span>
              </div>
            )}
            <div className="user-actions">
              <Link to="/profile" className="btn btn-outline" onClick={closeMobileMenu}>
                Profile
              </Link>
              <button onClick={() => { logout(); closeMobileMenu(); }} className="btn-logout">
                Logout
              </button>
            </div>
          </div>
        </div>
        
        {/* Mobile menu overlay */}
        {isMobileMenuOpen && (
          <div className="mobile-menu-overlay" onClick={closeMobileMenu}></div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
