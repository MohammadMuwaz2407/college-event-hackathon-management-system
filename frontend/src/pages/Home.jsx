import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Badge } from '../components/Badge';

export function Home() {
  const { user, isFaculty, login } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    courses: 0,
    hackathons: 0,
    participants: 0,
  });
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      const eventsData = await api.events.getAll();
      const eventsList = eventsData || [];
      const courses = eventsList.filter((e) => e.type === 'course').length;
      const hackathons = eventsList.filter((e) => e.type === 'hackathon').length;
      const participants = eventsList.reduce((acc, curr) => acc + (curr.participantCount || 0), 0);

      setStats({
        courses,
        hackathons,
        participants,
      });
      setRecentEvents(eventsList.slice(0, 4));
    } catch (err) {
      console.error('Failed to load home data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemoLogin = async (email, password, redirectPath) => {
    try {
      await login(email, password);
      navigate(redirectPath);
    } catch (err) {
      navigate('/login');
    }
  };

  return (
    <div className="home-container">
      {/* Simple Clean Hero */}
      <section className="home-simple-hero">
        <div className="home-hero-text">
          <h1>College Event & Hackathon Portal</h1>
          <p>
            Browse courses, participate in hackathons, and manage student schedules with clash prevention.
          </p>

          {/* Simple Statistics Boxes (No complex graphs) */}
          <div className="simple-stats-row">
            <div className="simple-stat-box">
              <div className="simple-stat-icon">📚</div>
              <div>
                <div className="simple-stat-num">{loading ? '...' : stats.courses}</div>
                <div className="simple-stat-label">Active Courses</div>
              </div>
            </div>

            <div className="simple-stat-box">
              <div className="simple-stat-icon">🚀</div>
              <div>
                <div className="simple-stat-num">{loading ? '...' : stats.hackathons}</div>
                <div className="simple-stat-label">Hackathons</div>
              </div>
            </div>

            <div className="simple-stat-box">
              <div className="simple-stat-icon">👥</div>
              <div>
                <div className="simple-stat-num">{loading ? '...' : stats.participants}</div>
                <div className="simple-stat-label">Total Participants</div>
              </div>
            </div>
          </div>

          <div className="home-quick-access">
            {user ? (
              <Link
                to={isFaculty ? '/faculty-dashboard' : '/student-dashboard'}
                className="btn btn-primary btn-lg"
              >
                Go to {isFaculty ? 'Faculty Dashboard' : 'My Schedule'} →
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary">
                  Login to Portal
                </Link>
                <Link to="/register" className="btn btn-outline-secondary">
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Quick Demo Access */}
        {!user && (
          <div className="quick-demo-box">
            <span className="demo-label">Demo Logins (Click to sign in instantly):</span>
            <div className="demo-buttons-row">
              <button
                type="button"
                className="btn btn-sm btn-outline-faculty"
                onClick={() =>
                  handleQuickDemoLogin(
                    'kiran.kumar@vishnu.edu.in',
                    'password123',
                    '/faculty-dashboard'
                  )
                }
              >
                👨‍🏫 Faculty: Dr. Kiran Kumar (kiran.kumar@vishnu.edu.in)
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-student"
                onClick={() =>
                  handleQuickDemoLogin(
                    '21b91a0501@vishnu.edu.in',
                    'password123',
                    '/student-dashboard'
                  )
                }
              >
                🎓 Student: Aarav Sharma (21b91a0501@vishnu.edu.in)
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Featured Courses & Hackathons */}
      <section className="home-list-section">
        <div className="section-head">
          <h2>Active Courses & Hackathons</h2>
          <Link to="/events" className="btn btn-sm btn-outline-primary">
            View All →
          </Link>
        </div>

        <div className="events-grid">
          {recentEvents.map((ev) => (
            <div key={ev._id} className="card event-public-card">
              <div className="event-card-top">
                <Badge type={ev.type} size="sm" />
                <span className="participant-chip">
                  👥 {ev.participantCount || 0} Enrolled
                </span>
              </div>

              <h3 className="event-public-title">{ev.title}</h3>
              <p className="event-public-desc">
                {ev.description || 'College event hosted by department faculty.'}
              </p>

              <div className="event-meta-list">
                <div className="meta-item">
                  <span>📅</span>
                  <span>
                    {ev.fromDate && ev.toDate
                      ? `${ev.fromDate} to ${ev.toDate}`
                      : ev.day || 'Scheduled'}
                  </span>
                </div>
                <div className="meta-item">
                  <span>⏰</span>
                  <span>
                    {ev.startTime} - {ev.endTime}
                  </span>
                </div>
                <div className="meta-item">
                  <span>📍</span>
                  <span>{ev.venue}</span>
                </div>
              </div>

              <div className="event-card-bottom-bar">
                <Link to="/events" className="btn btn-sm btn-outline-primary">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
