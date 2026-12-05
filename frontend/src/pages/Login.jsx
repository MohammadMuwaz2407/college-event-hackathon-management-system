import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertBanner } from '../components/AlertBanner';

// Exact regexes corresponding to backend validation
const STUDENT_EMAIL_REGEX = /^[0-9]{2}[a-zA-Z0-9]+@vishnu\.edu\.in$/i;
const FACULTY_EMAIL_REGEX = /^[a-zA-Z]+(?:\.[a-zA-Z]+)*@vishnu\.edu\.in$/i;

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Dynamic email feedback calculation
  const getEmailFeedback = () => {
    if (!email) return null;
    const clean = email.trim().toLowerCase();

    if (!clean.endsWith('@vishnu.edu.in')) {
      return {
        type: 'warning',
        text: 'Must use official institutional domain (@vishnu.edu.in)',
      };
    }

    if (STUDENT_EMAIL_REGEX.test(clean)) {
      return {
        type: 'student',
        text: '✓ Valid Student Institutional ID detected (<reg_number>@vishnu.edu.in)',
      };
    }

    if (FACULTY_EMAIL_REGEX.test(clean)) {
      return {
        type: 'faculty',
        text: '✓ Valid Faculty Institutional ID detected (<name>@vishnu.edu.in)',
      };
    }

    return {
      type: 'error',
      text: '✕ Invalid format: Student format requires <reg_number> (e.g. 21b91a0501) or Faculty format requires <name> (e.g. kiran.kumar)',
    };
  };

  const emailFeedback = getEmailFeedback();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    const clean = email.trim().toLowerCase();
    const isStudent = STUDENT_EMAIL_REGEX.test(clean);
    const isFaculty = FACULTY_EMAIL_REGEX.test(clean);

    if (!isStudent && !isFaculty) {
      setError(
        'Invalid email format. Must match <reg_number>@vishnu.edu.in for students or <name>@vishnu.edu.in for faculty.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(clean, password);
      if (res.user.role === 'faculty') {
        navigate('/faculty-dashboard');
      } else {
        navigate('/student-dashboard');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick fill helper for evaluator convenience
  const handleQuickFill = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
          </div>
          <h2>Portal Login</h2>
          <p>Access the College Event & Hackathon Management System</p>
        </div>

        {error && <AlertBanner type="error" message={error} onClose={() => setError('')} />}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="login-email">Institutional Email</label>
            <input
              id="login-email"
              type="email"
              className={`form-control ${
                emailFeedback?.type === 'student' || emailFeedback?.type === 'faculty'
                  ? 'is-valid'
                  : emailFeedback?.type === 'error'
                  ? 'is-invalid'
                  : ''
              }`}
              placeholder="e.g. 21b91a0501@vishnu.edu.in or kiran.kumar@vishnu.edu.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />

            {/* Dynamic Validation Feedback Indicator */}
            {emailFeedback && (
              <div className={`dynamic-email-feedback feedback-${emailFeedback.type}`}>
                <span className="feedback-indicator-icon">
                  {emailFeedback.type === 'student' && '🎓'}
                  {emailFeedback.type === 'faculty' && '👨‍🏫'}
                  {emailFeedback.type === 'warning' && 'ℹ️'}
                  {emailFeedback.type === 'error' && '⚠️'}
                </span>
                <span>{emailFeedback.text}</span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="form-control"
              placeholder="Enter your account password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Authenticating...' : 'Sign In to Portal'}
          </button>
        </form>

        {/* Quick Demo Login Credentials Bar */}
        <div className="quick-demo-box">
          <span className="demo-label">Demo Credentials (Click to autofill):</span>
          <div className="demo-buttons-row">
            <button
              type="button"
              className="btn btn-sm btn-outline-faculty"
              onClick={() => handleQuickFill('kiran.kumar@vishnu.edu.in', 'password123')}
            >
              👨‍🏫 Faculty: Dr. Kiran Kumar
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-student"
              onClick={() => handleQuickFill('21b91a0501@vishnu.edu.in', 'password123')}
            >
              🎓 Student: Aarav Sharma
            </button>
          </div>
        </div>

        <div className="auth-footer">
          <p>
            Need a new account? <Link to="/register">Register here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
