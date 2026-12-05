import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { Link } from 'react-router-dom';

export function StudentDashboard() {
  const { user } = useAuth();
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMySchedule();
  }, []);

  const loadMySchedule = async () => {
    setLoading(true);
    try {
      const data = await api.enrollments.getMySchedule();
      setSchedule(data || []);
    } catch (err) {
      console.error('Failed to load schedule:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      {/* Student Welcome & Profile Banner */}
      <div className="student-hero-banner">
        <div className="student-profile-info">
          <div className="student-big-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'S'}
          </div>
          <div>
            <div className="student-title-row">
              <h1 className="page-title">{user?.name}</h1>
              <span className="student-reg-tag">
                🎓 {user?.email?.split('@')[0].toUpperCase()}
              </span>
            </div>
            <p className="student-meta-subtitle">
              {user?.department} | Institutional ID: <code>{user?.email}</code>
            </p>
          </div>
        </div>

        <div className="student-status-badge-box">
          <div className="clash-shield-large">
            <span className="shield-icon">🛡️</span>
            <div>
              <strong>Schedule Verified</strong>
              <p>Zero Time Collisions Enforced</p>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-icon-wrapper blue">📚</div>
          <div>
            <div className="stat-value">
              {schedule.filter((s) => s.event?.type === 'course').length}
            </div>
            <div className="stat-label">Academic Courses</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper purple">🚀</div>
          <div>
            <div className="stat-value">
              {schedule.filter((s) => s.event?.type === 'hackathon').length}
            </div>
            <div className="stat-label">Hackathons</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper green">💡</div>
          <div>
            <div className="stat-value">
              {schedule.filter((s) => s.event?.type === 'workshop').length}
            </div>
            <div className="stat-label">Workshops</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper gold">⏱️</div>
          <div>
            <div className="stat-value">{schedule.length}</div>
            <div className="stat-label">Total Allotted Courses</div>
          </div>
        </div>
      </div>

      {/* Allotted Courses & Events Section (Weekly timetable removed as requested) */}
      <div className="timetable-section-header">
        <div>
          <h2>My Allotted Courses & Events</h2>
          <p>
            You are enrolled and allotted to these courses across all their scheduled dates
          </p>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Loading your allotted courses...</div>
      ) : schedule.length === 0 ? (
        <div className="empty-state-card" style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '40px 20px', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>📅</div>
          <h3>No Courses or Events Allotted Yet</h3>
          <p style={{ color: '#64748b', marginBottom: '20px' }}>
            Departmental faculty will allot your courses and hackathon sessions.
          </p>
          <Link to="/events" className="btn btn-primary">
            Browse All Campus Events
          </Link>
        </div>
      ) : (
        <div className="student-cards-grid">
          {schedule.map(({ enrollmentId, event, enrolledAt }) => (
            <div key={enrollmentId} className="card student-event-card">
              <div className="card-top-bar">
                <Badge type={event?.type} size="sm" />
                <span className="enrolled-date-pill">
                  Enrolled on: {new Date(enrolledAt).toLocaleDateString()}
                </span>
              </div>

              <h3 className="student-card-title">{event?.title}</h3>
              <p className="student-card-desc">
                {event?.description || 'Academic session organized under Department of Computer Science & Engineering.'}
              </p>

              <div className="card-detail-pills">
                <div className="detail-pill">
                  <span>📅 Allotted Period:</span>{' '}
                  <strong style={{ color: '#0f766e' }}>
                    {event?.fromDate && event?.toDate
                      ? `${event.fromDate} to ${event.toDate}`
                      : event?.fromDate || event?.day || 'All Scheduled Dates'}
                  </strong>
                </div>

                <div className="detail-pill">
                  <span>⏰ Daily Timing:</span>{' '}
                  <strong>
                    {event?.startTime} - {event?.endTime}
                  </strong>
                </div>

                <div className="detail-pill">
                  <span>📍 Venue / Link:</span> <strong>{event?.venue}</strong>
                </div>

                {event?.facultyName && (
                  <div className="detail-pill">
                    <span>👨‍🏫 Faculty:</span> <strong>{event.facultyName}</strong>
                  </div>
                )}
              </div>

              <div className="schedule-guarantee-footer">
                <span>✓ Allotted for all dates in period • Clash Protected</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default StudentDashboard;
