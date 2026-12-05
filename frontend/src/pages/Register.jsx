import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AlertBanner } from '../components/AlertBanner';

const STUDENT_EMAIL_REGEX = /^[0-9]{2}[a-zA-Z0-9]+@vishnu\.edu\.in$/i;
const FACULTY_EMAIL_REGEX = /^[a-zA-Z]+(?:\.[a-zA-Z]+)*@vishnu\.edu\.in$/i;

export function Register() {
  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Computer Science & Engineering');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Validate email based on currently selected role
  const getValidationState = () => {
    if (!email) return null;
    const clean = email.trim().toLowerCase();

    if (!clean.endsWith('@vishnu.edu.in')) {
      return {
        isValid: false,
        msg: 'Email must end with @vishnu.edu.in',
      };
    }

    if (role === 'student') {
      const valid = STUDENT_EMAIL_REGEX.test(clean);
      return {
        isValid: valid,
        msg: valid
          ? '✓ Valid student registration format'
          : 'Must match <reg_number>@vishnu.edu.in (e.g., 22b91a0599@vishnu.edu.in)',
      };
    }

    if (role === 'faculty') {
      const valid = FACULTY_EMAIL_REGEX.test(clean);
      return {
        isValid: valid,
        msg: valid
          ? '✓ Valid faculty name format'
          : 'Must match <name>@vishnu.edu.in (alphabetic/dots only, e.g. priya.sharma@vishnu.edu.in)',
      };
    }

    return null;
  };

  const validation = getValidationState();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !role) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (!validation?.isValid) {
      setError(validation?.msg || 'Please enter a valid institutional email format.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await register({
        name,
        email: email.trim().toLowerCase(),
        password,
        role,
        department,
      });

      if (res.user.role === 'faculty') {
        navigate('/faculty-dashboard');
      } else {
        navigate('/student-dashboard');
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-icon-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="28" height="28">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="8.5" cy="7" r="4" />
              <line x1="20" y1="8" x2="20" y2="14" />
              <line x1="23" y1="11" x2="17" y2="11" />
            </svg>
          </div>
          <h2>Create Account</h2>
          <p>Join the College Portal</p>
        </div>

        {error && <AlertBanner type="error" message={error} onClose={() => setError('')} />}

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Role Selection Tabs */}
          <div className="role-selector-group">
            <label className="field-label">Select Your Role</label>
            <div className="role-switch-buttons">
              <button
                type="button"
                className={`role-btn ${role === 'student' ? 'active student' : ''}`}
                onClick={() => setRole('student')}
              >
                🎓 Student
              </button>
              <button
                type="button"
                className={`role-btn ${role === 'faculty' ? 'active faculty' : ''}`}
                onClick={() => setRole('faculty')}
              >
                👨‍🏫 Faculty
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              type="text"
              className="form-control"
              placeholder={role === 'faculty' ? 'Dr. Priya Sharma' : 'Sai Krishna'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">
              Institutional Email{' '}
              <span className="role-helper-badge">
                {role === 'student' ? '<reg_number>@vishnu.edu.in' : '<name>@vishnu.edu.in'}
              </span>
            </label>
            <input
              id="reg-email"
              type="email"
              className={`form-control ${
                validation?.isValid ? 'is-valid' : validation?.isValid === false ? 'is-invalid' : ''
              }`}
              placeholder={
                role === 'student' ? '22b91a0599@vishnu.edu.in' : 'priya.sharma@vishnu.edu.in'
              }
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {validation && (
              <div
                className={`dynamic-email-feedback ${
                  validation.isValid ? 'feedback-student' : 'feedback-error'
                }`}
              >
                <span>{validation.msg}</span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="reg-dept">Department</label>
            <select
              id="reg-dept"
              className="form-control"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              <option value="Computer Science & Engineering">Computer Science & Engineering (CSE)</option>
              <option value="Information Technology">Information Technology (IT)</option>
              <option value="Artificial Intelligence & Data Science">AI & Data Science (AI&DS)</option>
              <option value="Electronics & Communication">Electronics & Communication (ECE)</option>
              <option value="Electrical & Electronics">Electrical & Electronics (EEE)</option>
              <option value="Mechanical Engineering">Mechanical Engineering</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              className="form-control"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Registering...' : 'Register Account'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
