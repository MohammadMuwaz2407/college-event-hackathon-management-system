/**
 * API client with automatic session cookie forwarding and error handling
 */

const BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Important: Sends express-session cookies
  };

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data.error || data.message || `Request failed with status ${response.status}`;
      const err = new Error(errorMsg);
      err.status = response.status;
      err.data = data;
      throw err;
    }

    return data;
  } catch (error) {
    throw error;
  }
}

export const api = {
  // Authentication
  auth: {
    me: () => request('/auth/me'),
    login: (credentials) =>
      request('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),
    register: (userData) =>
      request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      }),
    logout: () =>
      request('/auth/logout', {
        method: 'POST',
      }),
    getStudents: () => request('/auth/students'),
  },

  // Events & Courses
  events: {
    getAll: () => request('/events'),
    getById: (id) => request(`/events/${id}`),
    create: (eventData) =>
      request('/events', {
        method: 'POST',
        body: JSON.stringify(eventData),
      }),
    update: (id, eventData) =>
      request(`/events/${id}`, {
        method: 'PUT',
        body: JSON.stringify(eventData),
      }),
    delete: (id) =>
      request(`/events/${id}`, {
        method: 'DELETE',
      }),
  },

  // Enrollments & Collision Engine
  enrollments: {
    allot: (payloadOrStudentId, eventId) => {
      const body =
        typeof payloadOrStudentId === 'object'
          ? payloadOrStudentId
          : { studentId: payloadOrStudentId, eventId };
      return request('/enrollments/allot', {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },
    remove: (enrollmentId) =>
      request(`/enrollments/${enrollmentId}`, {
        method: 'DELETE',
      }),
    getMySchedule: (studentId) =>
      request(`/enrollments/my-schedule${studentId ? `?studentId=${studentId}` : ''}`),
    getAll: () => request('/enrollments/all'),
    checkConflict: (studentParam, eventId) => {
      let query = '';
      if (typeof studentParam === 'object') {
        if (studentParam.studentId) {
          query = `studentId=${studentParam.studentId}`;
        } else if (studentParam.studentNumber) {
          query = `studentNumber=${encodeURIComponent(studentParam.studentNumber)}`;
        }
      } else {
        query = `studentId=${studentParam}`;
      }
      return request(`/enrollments/check-conflict?${query}&eventId=${eventId}`);
    },
  },
};
