import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';
import { AlertBanner } from '../components/AlertBanner';

export function FacultyDashboard() {
  const { user } = useAuth();

  // State for events & students
  const [events, setEvents] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [loading, setLoading] = useState(true);

  // Student details input fields (Name & Number separately as requested)
  const [studentName, setStudentName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');

  // Form State for creating a new Event/Course with fromDate and toDate
  const todayStr = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    title: '',
    type: 'course',
    fromDate: todayStr,
    toDate: todayStr,
    startTime: '09:00',
    endTime: '11:00',
    venue: '',
    description: '',
    capacity: 60,
  });

  // Feedback states
  const [createSuccess, setCreateSuccess] = useState('');
  const [createError, setCreateError] = useState('');
  const [allotSuccess, setAllotSuccess] = useState('');
  const [allotError, setAllotError] = useState('');
  const [allotConflictDetails, setAllotConflictDetails] = useState(null);

  // Real-time conflict preview state
  const [conflictPreview, setConflictPreview] = useState(null);
  const [isCheckingConflict, setIsCheckingConflict] = useState(false);

  // Active roster modal / selected event detail
  const [activeEventRoster, setActiveEventRoster] = useState(null);
  const [rosterLoading, setRosterLoading] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const eventsData = await api.events.getAll();
      setEvents(eventsData || []);
      if (eventsData && eventsData.length > 0 && !selectedEventId) {
        setSelectedEventId(eventsData[0]._id);
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Real-time conflict checker when event or student number changes
  useEffect(() => {
    let isCancelled = false;

    async function checkConflict() {
      const cleanNum = studentNumber.trim();
      if (!selectedEventId || cleanNum.length < 5) {
        setConflictPreview(null);
        return;
      }

      setIsCheckingConflict(true);
      try {
        const res = await api.enrollments.checkConflict({ studentNumber: cleanNum }, selectedEventId);
        if (!isCancelled) {
          setConflictPreview(res);
        }
      } catch (err) {
        if (!isCancelled) {
          setConflictPreview(null);
        }
      } finally {
        if (!isCancelled) {
          setIsCheckingConflict(false);
        }
      }
    }

    const timer = setTimeout(checkConflict, 300);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [selectedEventId, studentNumber]);

  // Handle Event Creation with fromDate and toDate
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setCreateSuccess('');
    setCreateError('');

    try {
      const computedDay =
        formData.fromDate && formData.toDate && formData.fromDate !== formData.toDate
          ? `${formData.fromDate} to ${formData.toDate}`
          : formData.fromDate || 'Scheduled';

      const res = await api.events.create({
        ...formData,
        day: computedDay,
      });
      setCreateSuccess(`Event "${res.event.title}" created successfully!`);
      setFormData({
        title: '',
        type: 'course',
        fromDate: todayStr,
        toDate: todayStr,
        startTime: '09:00',
        endTime: '11:00',
        venue: '',
        description: '',
        capacity: 60,
      });
      // Refresh event list
      const refreshedEvents = await api.events.getAll();
      setEvents(refreshedEvents);
    } catch (err) {
      setCreateError(err.message || 'Failed to create event.');
    }
  };

  // Handle Adding Student with separate Name and Number
  const handleAddStudent = async (e) => {
    e.preventDefault();
    setAllotSuccess('');
    setAllotError('');
    setAllotConflictDetails(null);

    if (!selectedEventId) {
      setAllotError('Please select a course or event.');
      return;
    }

    if (!studentName.trim() || !studentNumber.trim()) {
      setAllotError('Please enter both student name and student registration number.');
      return;
    }

    try {
      const res = await api.enrollments.allot({
        studentName: studentName.trim(),
        studentNumber: studentNumber.trim(),
        eventId: selectedEventId,
      });

      setAllotSuccess(res.message || 'Student added successfully!');
      setStudentName('');
      setStudentNumber('');
      setConflictPreview(null);

      // Refresh events to update participant count
      const refreshedEvents = await api.events.getAll();
      setEvents(refreshedEvents);

      // If active roster is open, refresh it
      if (activeEventRoster && activeEventRoster._id === selectedEventId) {
        openRoster(selectedEventId);
      }
    } catch (err) {
      setAllotError(err.message || 'Failed to add student.');
      if (err.data && err.data.conflictDetails) {
        setAllotConflictDetails(err.data.conflictDetails);
      }
    }
  };

  // Open participant roster for an event
  const openRoster = async (eventId) => {
    setRosterLoading(true);
    try {
      const eventDetails = await api.events.getById(eventId);
      setActiveEventRoster(eventDetails);
    } catch (err) {
      console.error('Failed to load roster:', err);
    } finally {
      setRosterLoading(false);
    }
  };

  // Remove student from an event
  const handleRemoveStudent = async (enrollmentId) => {
    try {
      await api.enrollments.remove(enrollmentId);
      if (activeEventRoster) {
        openRoster(activeEventRoster._id);
      }
      const refreshedEvents = await api.events.getAll();
      setEvents(refreshedEvents);
    } catch (err) {
      alert(err.message || 'Could not remove student from event.');
    }
  };

  const selectedEvent = events.find((e) => e._id === selectedEventId);

  // Quick helper to fill student details for demonstration
  const handleQuickFillStudent = (name, number) => {
    setStudentName(name);
    setStudentNumber(number);
  };

  return (
    <div className="dashboard-container">
      {/* Top Header */}
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">Faculty Dashboard</h1>
          <p className="page-subtitle">
            Logged in as <strong>{user?.name}</strong> ({user?.department})
          </p>
        </div>
      </div>

      <div className="dashboard-grid-two-col">
        {/* ============================================================== */}
        {/* COLUMN 1: Add Student with Name & Number (Separately asked) */}
        {/* ============================================================== */}
        <div className="card panel-card">
          <div className="card-header">
            <div className="card-title-group">
              <span className="panel-badge-icon">➕</span>
              <h3>Add Student to Course / Event</h3>
            </div>
            <span className="clash-shield-tag">
              Clash Check Active
            </span>
          </div>

          <p className="panel-description">
            Enter the student details to enroll them. The system automatically checks for schedule time conflicts.
          </p>

          {allotSuccess && (
            <AlertBanner
              type="success"
              message={allotSuccess}
              onClose={() => setAllotSuccess('')}
            />
          )}

          {allotError && (
            <AlertBanner
              type="error"
              message={allotError}
              details={allotConflictDetails}
              onClose={() => {
                setAllotError('');
                setAllotConflictDetails(null);
              }}
            />
          )}

          <form onSubmit={handleAddStudent} className="allocation-form">
            <div className="form-group">
              <label htmlFor="allot-event-select">1. Select Course or Event</label>
              <select
                id="allot-event-select"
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
                  📅 <strong>{selectedEvent.fromDate && selectedEvent.toDate ? `${selectedEvent.fromDate} to ${selectedEvent.toDate}` : selectedEvent.day}</strong> | ⏰{' '}
                  <strong>{selectedEvent.startTime} - {selectedEvent.endTime}</strong> | 📍 {selectedEvent.venue}
                </span>
              </div>
            )}

            {/* Separate Student Details Inputs */}
            <div className="form-group">
              <label htmlFor="student-name-input">2. Student Name</label>
              <input
                id="student-name-input"
                type="text"
                className="form-control"
                placeholder="e.g. Aarav Sharma"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="student-number-input">3. Student Registration Number</label>
              <input
                id="student-number-input"
                type="text"
                className="form-control"
                placeholder="e.g. 21b91a0501"
                value={studentNumber}
                onChange={(e) => setStudentNumber(e.target.value)}
                required
              />
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                Enter student roll number (e.g. 21b91a0501).
              </span>
            </div>

            {/* Quick Helper buttons */}
            <div style={{ marginBottom: '14px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', color: '#64748b', alignSelf: 'center' }}>Quick Fill:</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => handleQuickFillStudent('Aarav Sharma', '21b91a0501')}
              >
                Aarav (21b91a0501)
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => handleQuickFillStudent('Ananya Verma', '21b91a0502')}
              >
                Ananya (21b91a0502)
              </button>
            </div>

            {/* Real-time Conflict Alert */}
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
                    Clashes with: <strong>{conflictPreview.conflictingEvent.title}</strong>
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
                Student is already added to this course/event.
              </div>
            )}

            {!isCheckingConflict && conflictPreview && !conflictPreview.hasConflict && !conflictPreview.isAlreadyEnrolled && studentNumber.trim().length >= 5 && (
              <div className="conflict-clear-banner">
                ✓ No schedule clash detected for this student!
              </div>
            )}

            <button
              type="submit"
              className={`btn btn-block ${conflictPreview?.hasConflict ? 'btn-danger' : 'btn-primary'}`}
              disabled={loading || isCheckingConflict}
            >
              {conflictPreview?.hasConflict ? 'Attempt Allotment (Will Trigger Clash Check)' : 'Add Student'}
            </button>
          </form>
        </div>

        {/* ============================================================== */}
        {/* COLUMN 2: Create New Event / Course Form with From & To Dates */}
        {/* ============================================================== */}
        <div className="card panel-card">
          <div className="card-header">
            <div className="card-title-group">
              <span className="panel-badge-icon">📅</span>
              <h3>Create Event or Course</h3>
            </div>
          </div>

          {createSuccess && (
            <AlertBanner
              type="success"
              message={createSuccess}
              onClose={() => setCreateSuccess('')}
            />
          )}

          {createError && (
            <AlertBanner
              type="error"
              message={createError}
              onClose={() => setCreateError('')}
            />
          )}

          <form onSubmit={handleCreateEvent} className="event-create-form">
            <div className="form-group">
              <label htmlFor="ev-title">Title / Course Name</label>
              <input
                id="ev-title"
                type="text"
                className="form-control"
                placeholder="e.g. Web Development Bootcamp"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="ev-type">Type</label>
              <select
                id="ev-type"
                className="form-control"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="course">Course</option>
                <option value="hackathon">Hackathon</option>
                <option value="workshop">Workshop</option>
              </select>
            </div>

            {/* From Date & To Date Pickers as requested */}
            <div className="form-row-two">
              <div className="form-group">
                <label htmlFor="ev-fromdate">From Date</label>
                <input
                  id="ev-fromdate"
                  type="date"
                  className="form-control"
                  value={formData.fromDate}
                  onChange={(e) => setFormData({ ...formData, fromDate: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="ev-todate">To Date</label>
                <input
                  id="ev-todate"
                  type="date"
                  className="form-control"
                  value={formData.toDate}
                  onChange={(e) => setFormData({ ...formData, toDate: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* Time Pickers */}
            <div className="form-row-two">
              <div className="form-group">
                <label htmlFor="ev-starttime">Start Time</label>
                <input
                  id="ev-starttime"
                  type="time"
                  className="form-control"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="ev-endtime">End Time</label>
                <input
                  id="ev-endtime"
                  type="time"
                  className="form-control"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-row-two">
              <div className="form-group">
                <label htmlFor="ev-venue">Venue or Meeting Link</label>
                <input
                  id="ev-venue"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Lab 3 / Seminar Hall"
                  value={formData.venue}
                  onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="ev-cap">Capacity</label>
                <input
                  id="ev-cap"
                  type="number"
                  className="form-control"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  min="1"
                  max="500"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="ev-desc">Description (Optional)</label>
              <textarea
                id="ev-desc"
                className="form-control"
                rows="2"
                placeholder="Brief description about this session..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              ></textarea>
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              Create Event / Course
            </button>
          </form>
        </div>
      </div>

      {/* ============================================================== */}
      {/* SECTION 2: Active Events & Participant List */}
      {/* ============================================================== */}
      <div className="dashboard-section">
        <div className="section-header" style={{ marginBottom: '12px' }}>
          <h2>Courses and Events</h2>
        </div>

        <div className="events-table-card">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Dates & Time</th>
                <th>Venue</th>
                <th>Participants</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev._id}>
                  <td>
                    <strong>{ev.title}</strong>
                  </td>
                  <td>
                    <Badge type={ev.type} size="sm" />
                  </td>
                  <td>
                    <span className="slot-badge">
                      📅 {ev.fromDate && ev.toDate ? `${ev.fromDate} to ${ev.toDate}` : ev.day} | ⏰ {ev.startTime} - {ev.endTime}
                    </span>
                  </td>
                  <td>{ev.venue}</td>
                  <td>
                    <span className="participant-count-pill">
                      {ev.participantCount || 0} / {ev.capacity || 60}
                    </span>
                  </td>
                  <td>
                    {/* Changed terminology as requested: "view and manage" */}
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm"
                      onClick={() => openRoster(ev._id)}
                    >
                      View and Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================== */}
      {/* MODAL: Participant List with Remove Action */}
      {/* ============================================================== */}
      {activeEventRoster && (
        <div className="modal-backdrop" onClick={() => setActiveEventRoster(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Participant List: {activeEventRoster.title}</h3>
                <span className="modal-sub">
                  {activeEventRoster.fromDate && activeEventRoster.toDate
                    ? `${activeEventRoster.fromDate} to ${activeEventRoster.toDate}`
                    : activeEventRoster.day}{' '}
                  ({activeEventRoster.startTime} - {activeEventRoster.endTime}) | Venue: {activeEventRoster.venue}
                </span>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setActiveEventRoster(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-body">
              {rosterLoading ? (
                <p>Loading participants...</p>
              ) : activeEventRoster.participants && activeEventRoster.participants.length > 0 ? (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>Registration Number / Email</th>
                      <th>Department</th>
                      <th>Date Added</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeEventRoster.participants.map((item) => (
                      <tr key={item.enrollmentId}>
                        <td>
                          <strong>{item.student?.name}</strong>
                        </td>
                        <td>
                          <code className="reg-code">{item.student?.email}</code>
                        </td>
                        <td>{item.student?.department}</td>
                        <td>{new Date(item.enrolledAt).toLocaleDateString()}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleRemoveStudent(item.enrollmentId)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={{ textAlign: 'center', padding: '30px 20px', color: '#64748b' }}>
                  <p>No students enrolled yet for this event.</p>
                  <p style={{ fontSize: '0.82rem', marginTop: '6px' }}>
                    Use the Add Student panel above to add students by name and registration number.
                  </p>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setActiveEventRoster(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FacultyDashboard;
