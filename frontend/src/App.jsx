import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { FacultyDashboard } from './pages/FacultyDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import { ManageEvents } from './pages/ManageEvents';
import { Allotments } from './pages/Allotments';
import { BrowseEvents } from './pages/BrowseEvents';

// Protected Route wrapper for Faculty only
function FacultyRoute({ children }) {
  const { user, isFaculty, loading } = useAuth();

  if (loading) {
    return <div className="page-loading-spinner">Verifying credentials...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isFaculty) {
    return <Navigate to="/student-dashboard" replace />;
  }

  return children;
}

// Protected Route wrapper for Student (or any authenticated user)
function AuthenticatedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="page-loading-spinner">Verifying session...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export function App() {
  return (
    <div className="app-layout">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/events" element={<BrowseEvents />} />

          {/* Student Dashboard */}
          <Route
            path="/student-dashboard"
            element={
              <AuthenticatedRoute>
                <StudentDashboard />
              </AuthenticatedRoute>
            }
          />

          {/* Faculty Protected Routes */}
          <Route
            path="/faculty-dashboard"
            element={
              <FacultyRoute>
                <FacultyDashboard />
              </FacultyRoute>
            }
          />
          <Route
            path="/manage-events"
            element={
              <FacultyRoute>
                <ManageEvents />
              </FacultyRoute>
            }
          />
          <Route
            path="/allotments"
            element={
              <FacultyRoute>
                <Allotments />
              </FacultyRoute>
            }
          />

          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="portal-footer">
        <div className="footer-container">
          <div className="footer-left">
            <span className="footer-brand">College Event & Hackathon Portal</span>
            <p className="footer-copyright">
              Department of Computer Science & Engineering • Academic Portal
            </p>
          </div>
          <div className="footer-right">
            <span className="footer-badge">MERN Stack Architecture</span>
            <span className="footer-badge">Collision Engine v2.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
