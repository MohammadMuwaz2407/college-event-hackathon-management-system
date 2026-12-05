import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Badge } from './Badge';

export function Navbar() {
  const { user, isFaculty, isStudent, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar-header">
      <div className="navbar-container">
        {/* Brand / Logo */}
        <Link to="/" className="navbar-brand">
          <div className="brand-logo-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-title">COLLEGE PORTAL</span>
            <span className="brand-subtitle">Events & Hackathons</span>
          </div>
        </Link>

        {/* Navigation Links based on Auth Role */}
        <nav className="navbar-nav">
          <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Home
          </NavLink>

          {isFaculty && (
            <>
              <NavLink
                to="/faculty-dashboard"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/manage-events"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Manage Events
              </NavLink>
              <NavLink
                to="/allotments"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Allotments
              </NavLink>
            </>
          )}

          {isStudent && (
            <>
              <NavLink
                to="/student-dashboard"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                My Schedule
              </NavLink>
              <NavLink
                to="/events"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Browse Events
              </NavLink>
            </>
          )}

          {!user && (
            <>
              <NavLink
                to="/events"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Browse Events
              </NavLink>
              <NavLink
                to="/login"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="btn btn-primary btn-sm register-btn"
              >
                Register
              </NavLink>
            </>
          )}
        </nav>

        {/* User Profile / Logout Area */}
        {user && (
          <div className="navbar-user-actions">
            <div className="user-profile-badge">
              <div className="user-avatar">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="user-meta">
                <span className="user-name">{user.name}</span>
                <span className="user-role-line">
                  <Badge variant={user.role} size="sm">
                    {user.role === 'faculty' ? 'Faculty Member' : 'Student'}
                  </Badge>
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="btn btn-outline-danger btn-sm logout-btn"
              title="Logout from session"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
