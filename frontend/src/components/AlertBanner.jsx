import React from 'react';

export function AlertBanner({ type = 'error', message, details, onClose }) {
  if (!message) return null;

  const isError = type === 'error' || type === 'danger';
  const isWarning = type === 'warning';
  const isSuccess = type === 'success';

  return (
    <div
      className={`alert-banner ${
        isError ? 'alert-error' : isWarning ? 'alert-warning' : 'alert-success'
      }`}
      role="alert"
    >
      <div className="alert-content">
        <div className="alert-icon">
          {isError && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          )}
          {isWarning && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          )}
          {isSuccess && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          )}
        </div>

        <div className="alert-text-group">
          <p className="alert-message">{message}</p>
          {details && (
            <div className="alert-details">
              {typeof details === 'string' ? (
                <span>{details}</span>
              ) : (
                <div className="alert-conflict-card">
                  <div>
                    <strong>Conflicting Session:</strong> {details.conflictingEventTitle || details.title}
                  </div>
                  <div>
                    <strong>Time Slot:</strong> {details.day} ({details.time || `${details.startTime} - ${details.endTime}`})
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {onClose && (
        <button type="button" className="alert-close-btn" onClick={onClose} aria-label="Dismiss alert">
          ✕
        </button>
      )}
    </div>
  );
}

export default AlertBanner;
