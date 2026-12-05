import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Badge } from '../components/Badge';
import { AlertBanner } from '../components/AlertBanner';

export function Allotments() {
  const [allotments, setAllotments] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form selections: Course/Event ID, Student Name, Student Registration Number
  const [selectedEventId, setSelectedEventId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');

  // Conflict & feedback states
  const [conflictPreview, setConflictPreview] = useState(null);
  const [isCheckingConflict, setIsCheckingConflict] = useState(false);
  const [statusAlert, setStatusAlert] = useState({ type: '', msg: '', details: null });

  // Filter state for allotments table
  const [filterEvent, setFilterEvent] = useState('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [allotmentData, eventData] = await Promise.all([
        api.enrollments.getAll(),
        api.events.getAll(),
      ]);
      setAllotments(allotmentData || []);
      setEvents(eventData || []);
      if (eventData && eventData.length > 0 && !selectedEventId) {
        setSelectedEventId(eventData[0]._id);
      }
    } catch (err) {
      setStatusAlert({ type: 'error', msg: err.message || 'Failed to load allotments.' });
    } finally {
      setLoading(false);
    }
  };

  // Real-time conflict preview when student number or event changes
  useEffect(() => {
    let cancelled = false;
    async function checkConflict() {
      const cleanNum = studentNumber.trim();
      if (!selectedEventId || cleanNum.length < 5) {
        setConflictPreview(null);
        return;
      }
      setIsCheckingConflict(true);
      try {
        const res = await api.enrollments.checkConflict({ studentNumber: cleanNum }, selectedEventId);
        if (!cancelled) setConflictPreview(res);
      } catch (err) {
        if (!cancelled) setConflictPreview(null);
      } finally {
        if (!cancelled) setIsCheckingConflict(false);
      }
    }

    const timer = setTimeout(checkConflict, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [selectedEventId, studentNumber]);

  // Submit Allotment
  const handleAllot = async (e) => {
    e.preventDefault();
    setStatusAlert({ type: '', msg: '', details: null });

    if (!selectedEventId) {
      setStatusAlert({ type: 'error', msg: 'Please select a course or event.' });
      return;
    }

    if (!studentName.trim() || !studentNumber.trim()) {
      setStatusAlert({
        type: 'error',
        msg: 'Please provide both Student Name and Student Registration Number.',
      });
      return;
    }

    try {
      const res = await api.enrollments.allot({
        studentName: studentName.trim(),
        studentNumber: studentNumber.trim(),
        eventId: selectedEventId,
      });

      setStatusAlert({
        type: 'success',
        msg: res.message || 'Student added successfully without schedule clash.',
      });
      setStudentName('');
      setStudentNumber('');
      setConflictPreview(null);

      // Reload allotments
      const refreshedAllotments = await api.enrollments.getAll();
      setAllotments(refreshedAllotments || []);
    } catch (err) {
      setStatusAlert({
        type: 'error',
        msg: err.message || 'Allocation rejected.',
        details: err.data?.conflictDetails || null,
      });
    }
  };

  // Remove participant
  const handleRemove = async (enrollmentId, studentDisplayName, eventTitle) => {
    if (!window.confirm(`Remove ${studentDisplayName} from "${eventTitle}"?`)) {
      return;
    }

    try {
      await api.enrollments.remove(enrollmentId);
      setStatusAlert({
        type: 'success',
        msg: `Removed ${studentDisplayName} from "${eventTitle}".`,
      });
      setAllotments(allotments.filter((a) => a._id !== enrollmentId));
    } catch (err) {
      setStatusAlert({ type: 'error', msg: err.message || 'Failed to remove student.' });
    }
  };

  const filteredAllotments =
    filterEvent === 'all'
      ? allotments
      : allotments.filter((a) => a.eventId?._id === filterEvent);

  const selectedEvent = events.find((e) => e._id === selectedEventId);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">Student Allotments</h1>
          <p className="page-subtitle">
            Add students to courses and hackathons with schedule conflict protection
          </p>
        </div>
      </div>

      {statusAlert.msg && (
        <AlertBanner
          type={statusAlert.type}
          message={statusAlert.msg}
          details={statusAlert.details}
          onClose={() => setStatusAlert({ type: '', msg: '', details: null })}
        />
      )}

      {/* Add Student Panel asking Name and Number separately */}
      <div className="card panel-card">
        <div className="card-header">
          <div className="card-title-group">
            <span className="panel-badge-icon">➕</span>
            <h3>Add Student to Course or Event</h3>
          </div>
          <span className="clash-shield-tag">
            Clash Check Active
          </span>
        </div>

        <form onSubmit={handleAllot} className="allocation-grid-form">
          <div className="form-group">
            <label htmlFor="allot-ev">1. Select Course or Event</label>
            <select
              id="allot-ev"
              className="form-control"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              required
            >
              <option value="">-- Choose Course or Event --</option>
              {events.map((ev) => (
                <option key={ev._id} value={ev._id}>
                  [{ev.type.toUpperCase()}] {ev.title} (
                  {ev.fromDate && ev.toDate ? `${ev.fromDate} to ${ev.toDate}` : ev.day} {ev.startTime}-{ev.endTime}
                  )
                </option>
              ))}
            </select>
          </div>

          {selectedEvent && (
            <div className="selected-event-preview-bar">
              <Badge type={selectedEvent.type} size="sm" />
              <span>
                <strong>Dates:</strong>{' '}
                {selectedEvent.fromDate && selectedEvent.toDate
                  ? `${selectedEvent.fromDate} to ${selectedEvent.toDate}`
                  : selectedEvent.day}{' '}
                | <strong>Time:</strong> {selectedEvent.startTime} - {selectedEvent.endTime} |{' '}
                <strong>Venue:</strong> {selectedEvent.venue}
              </span>
            </div>
          )}

          <div className="form-row-two">
            <div className="form-group">
              <label htmlFor="allot-st-name">2. Student Name</label>
              <input
                id="allot-st-name"
                type="text"
                className="form-control"
                placeholder="e.g. Aarav Sharma"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="allot-st-num">3. Student Registration Number</label>
              <input
                id="allot-st-num"
                type="text"
                className="form-control"
                placeholder="e.g. 21b91a0501"
                value={studentNumber}
                onChange={(e) => setStudentNumber(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Conflict Alerts */}
          {isCheckingConflict && (
            <div className="checking-conflict-indicator">
              <span className="spinner-sm"></span> Checking schedule availability...
            </div>
          )}

          {!isCheckingConflict && conflictPreview && conflictPreview.hasConflict && (
            <div className="realtime-conflict-banner">
              <div className="conflict-banner-header">
                <span>⚠️</span>
                <span>Schedule Conflict Detected</span>
              </div>
              <p className="conflict-banner-text">{conflictPreview.error}</p>
              <div className="conflicting-session-pill">
                <span>
                  Clashing Event: <strong>{conflictPreview.conflictingEvent.title}</strong>
                </span>
                <span>
                  Slot: {conflictPreview.conflictingEvent.day} ({conflictPreview.conflictingEvent.startTime} -{' '}
                  {conflictPreview.conflictingEvent.endTime})
                </span>
              </div>
            </div>
          )}

          {!isCheckingConflict && conflictPreview && conflictPreview.isAlreadyEnrolled && (
            <div className="already-enrolled-banner">
              Student is already registered in this event.
            </div>
          )}

          {!isCheckingConflict && conflictPreview && !conflictPreview.hasConflict && !conflictPreview.isAlreadyEnrolled && studentNumber.trim().length >= 5 && (
            <div className="conflict-clear-banner">
              ✓ Slot is available! No schedule conflict detected for this student.
            </div>
          )}

          <div style={{ marginTop: '10px' }}>
            <button
              type="submit"
              className={`btn ${conflictPreview?.hasConflict ? 'btn-danger' : 'btn-primary'}`}
              disabled={isCheckingConflict}
            >
              {conflictPreview?.hasConflict
                ? 'Attempt Allotment (Will Trigger Clash Check)'
                : 'Allot Student to Event'}
            </button>
          </div>
        </form>
      </div>

      {/* Filter and Allotments Table */}
      <div className="dashboard-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2>Current Allotments</h2>
            <p style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Showing {filteredAllotments.length} active allotments
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label htmlFor="filter-event" style={{ fontSize: '0.85rem', fontWeight: '600' }}>
              Filter by Event:
            </label>
            <select
              id="filter-event"
              className="form-control"
              style={{ width: 'auto', padding: '6px 10px' }}
              value={filterEvent}
              onChange={(e) => setFilterEvent(e.target.value)}
            >
              <option value="all">All Events & Courses</option>
              {events.map((ev) => (
                <option key={ev._id} value={ev._id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="events-table-card">
          {loading ? (
            <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>Loading allotments...</div>
          ) : filteredAllotments.length === 0 ? (
            <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
              No allotments match your current filter.
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Registration Email</th>
                  <th>Department</th>
                  <th>Course / Event</th>
                  <th>Dates & Time</th>
                  <th>Venue</th>
                  <th>Date Added</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredAllotments.map((a) => (
                  <tr key={a._id}>
                    <td>
                      <strong>{a.studentId?.name || 'Unknown Student'}</strong>
                    </td>
                    <td>
                      <code className="reg-code">{a.studentId?.email}</code>
                    </td>
                    <td>{a.studentId?.department}</td>
                    <td>
                      <Badge type={a.eventId?.type} size="sm" />{' '}
                      <span>{a.eventId?.title || 'Unknown Event'}</span>
                    </td>
                    <td>
                      <span className="slot-badge">
                        📅{' '}
                        {a.eventId?.fromDate && a.eventId?.toDate
                          ? `${a.eventId?.fromDate} to ${a.eventId?.toDate}`
                          : a.eventId?.day}{' '}
                        | ⏰ {a.eventId?.startTime} - {a.eventId?.endTime}
                      </span>
                    </td>
                    <td>{a.eventId?.venue}</td>
                    <td>{new Date(a.enrolledAt || a.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() =>
                          handleRemove(a._id, a.studentId?.name, a.eventId?.title)
                        }
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

export default Allotments;
