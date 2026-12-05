import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Badge } from '../components/Badge';
import { AlertBanner } from '../components/AlertBanner';

export function ManageEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState(null);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await api.events.getAll();
      setEvents(data || []);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to load events.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"? This will also remove all student enrollments for this event.`)) {
      return;
    }

    try {
      await api.events.delete(id);
      setStatusMsg({ type: 'success', text: `Event "${title}" successfully removed.` });
      loadEvents();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to delete event.' });
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.events.update(editingEvent._id, editingEvent);
      setStatusMsg({ type: 'success', text: `Event "${editingEvent.title}" updated successfully.` });
      setEditingEvent(null);
      loadEvents();
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to update event.' });
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">Manage Events & Courses</h1>
          <p className="page-subtitle">
            Create, modify, update schedules, and manage course configurations
          </p>
        </div>
      </div>

      {statusMsg.text && (
        <AlertBanner
          type={statusMsg.type}
          message={statusMsg.text}
          onClose={() => setStatusMsg({ type: '', text: '' })}
        />
      )}

      {loading ? (
        <div className="loading-state">Loading portal events...</div>
      ) : (
        <div className="events-grid">
          {events.map((ev) => (
            <div key={ev._id} className="card event-admin-card">
              <div className="event-card-top">
                <Badge type={ev.type} size="sm" />
                <span className="event-capacity-tag">
                  👥 {ev.participantCount || 0} / {ev.capacity || 60}
                </span>
              </div>

              <h3 className="event-admin-title">{ev.title}</h3>
              <p className="event-admin-desc">
                {ev.description || 'No detailed syllabus or event summary provided.'}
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
              </div>

              <div className="event-card-actions">
                <button
                  type="button"
                  className="btn btn-outline-primary btn-sm"
                  onClick={() =>
                    setEditingEvent({
                      ...ev,
                      fromDate: ev.fromDate || '',
                      toDate: ev.toDate || '',
                    })
                  }
                >
                  Edit Schedule
                </button>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => handleDelete(ev._id, ev.title)}
                >
                  Delete Event
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Event Modal */}
      {editingEvent && (
        <div className="modal-backdrop" onClick={() => setEditingEvent(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Event / Course Schedule</h3>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setEditingEvent(null)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdate} className="edit-event-form">
              <div className="modal-body">
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingEvent.title}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, title: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Type</label>
                  <select
                    className="form-control"
                    value={editingEvent.type}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, type: e.target.value })
                    }
                  >
                    <option value="course">Course</option>
                    <option value="hackathon">Hackathon</option>
                    <option value="workshop">Workshop</option>
                  </select>
                </div>

                <div className="form-row-two">
                  <div className="form-group">
                    <label>From Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={editingEvent.fromDate || ''}
                      onChange={(e) =>
                        setEditingEvent({ ...editingEvent, fromDate: e.target.value })
                      }
                    />
                  </div>

                  <div className="form-group">
                    <label>To Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={editingEvent.toDate || ''}
                      onChange={(e) =>
                        setEditingEvent({ ...editingEvent, toDate: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-row-two">
                  <div className="form-group">
                    <label>Start Time</label>
                    <input
                      type="time"
                      className="form-control"
                      value={editingEvent.startTime}
                      onChange={(e) =>
                        setEditingEvent({ ...editingEvent, startTime: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>End Time</label>
                    <input
                      type="time"
                      className="form-control"
                      value={editingEvent.endTime}
                      onChange={(e) =>
                        setEditingEvent({ ...editingEvent, endTime: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Venue</label>
                  <input
                    type="text"
                    className="form-control"
                    value={editingEvent.venue}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, venue: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={editingEvent.description || ''}
                    onChange={(e) =>
                      setEditingEvent({ ...editingEvent, description: e.target.value })
                    }
                  ></textarea>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setEditingEvent(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageEvents;
