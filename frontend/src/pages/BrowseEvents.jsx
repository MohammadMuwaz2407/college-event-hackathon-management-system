import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Badge } from '../components/Badge';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export function BrowseEvents() {
  const { user, isFaculty } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await api.events.getAll();
      setEvents(data || []);
    } catch (err) {
      console.error('Failed to load events:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = events.filter((ev) => {
    const matchesType = filterType === 'all' || ev.type === filterType;
    const matchesSearch =
      ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ev.description && ev.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">Campus Events & Hackathons Directory</h1>
          <p className="page-subtitle">
            Explore active courses, hackathons, and technology workshops across the institution
          </p>
        </div>

        {isFaculty && (
          <Link to="/faculty-dashboard" className="btn btn-primary">
            + Create New Event
          </Link>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="search-filter-card">
        <div className="search-input-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search by event title, technology, or venue..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-pill-group">
          <button
            type="button"
            className={`filter-pill ${filterType === 'all' ? 'active' : ''}`}
            onClick={() => setFilterType('all')}
          >
            All Sessions ({events.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${filterType === 'hackathon' ? 'active' : ''}`}
            onClick={() => setFilterType('hackathon')}
          >
            Hackathons
          </button>
          <button
            type="button"
            className={`filter-pill ${filterType === 'course' ? 'active' : ''}`}
            onClick={() => setFilterType('course')}
          >
            Courses
          </button>
          <button
            type="button"
            className={`filter-pill ${filterType === 'workshop' ? 'active' : ''}`}
            onClick={() => setFilterType('workshop')}
          >
            Workshops
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Loading campus events...</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state-card">
          <p>No events found matching your criteria.</p>
        </div>
      ) : (
        <div className="events-grid">
          {filtered.map((ev) => (
            <div key={ev._id} className="card event-public-card">
              <div className="event-card-top">
                <Badge type={ev.type} size="sm" />
                <span className="participant-chip">
                  👥 {ev.participantCount || 0} Registered
                </span>
              </div>

              <h3 className="event-public-title">{ev.title}</h3>
              <p className="event-public-desc">
                {ev.description || 'Hands-on college session hosted by department faculty.'}
              </p>

              <div className="event-meta-list">
                <div className="meta-item">
                  <span className="meta-icon">📅</span>
                  <span>
                    {ev.fromDate && ev.toDate
                      ? `${ev.fromDate} to ${ev.toDate}`
                      : ev.day || 'Scheduled'}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-icon">⏰</span>
                  <span>
                    {ev.startTime} - {ev.endTime}
                  </span>
                </div>
                <div className="meta-item">
                  <span className="meta-icon">📍</span>
                  <span>{ev.venue}</span>
                </div>
                {ev.facultyName && (
                  <div className="meta-item">
                    <span className="meta-icon">👨‍🏫</span>
                    <span>In-Charge: {ev.facultyName}</span>
                  </div>
                )}
              </div>

              <div className="event-card-bottom-bar">
                <span className="event-status-active">● Active Registration</span>
                {isFaculty ? (
                  <Link
                    to="/allotments"
                    className="btn btn-outline-primary btn-sm"
                  >
                    Allot Students
                  </Link>
                ) : user ? (
                  <Link
                    to="/student-dashboard"
                    className="btn btn-outline-secondary btn-sm"
                  >
                    View in Timetable
                  </Link>
                ) : (
                  <Link to="/login" className="btn btn-primary btn-sm">
                    Sign in to Participate
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BrowseEvents;
