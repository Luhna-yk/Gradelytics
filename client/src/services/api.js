// services/api.js — Centralised Axios API layer (Full Upgrade)
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gl_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth API ──────────────────────────────────────────────────────────────────
export const authAPI = {
  login:           (data) => api.post('/api/auth/login', data),
  register:        (data) => api.post('/api/auth/register', data),
  me:              ()     => api.get('/api/auth/me'),
  myStudentRecord: ()     => api.get('/api/auth/my-student-record'),
};

// ── Students API ──────────────────────────────────────────────────────────────
export const studentsAPI = {
  getAll:          (params) => api.get('/api/students', { params }),
  getOne:          (id)     => api.get(`/api/students/${id}`),
  search:          (params) => api.get('/api/students/search', { params }),
  create:          (data)   => api.post('/api/students', data),
  update:          (id, data) => api.put(`/api/students/${id}`, data),
  addSemester:     (id, data) => api.put(`/api/students/${id}/semesters`, data),
  editSemester:    (id, index, data) => api.put(`/api/students/${id}/semesters/${index}`, data),
  deleteSemester:  (id, index) => api.delete(`/api/students/${id}/semesters/${index}`),
  addGrade:        (id, data) => api.put(`/api/students/${id}/grades`, data),
  addAssignment:   (id, data) => api.put(`/api/students/${id}/assignments`, data),
  remove:          (id)     => api.delete(`/api/students/${id}`),
  // New Inquiries Support
  submitInquiry:   (question) => api.post('/api/students/inquiry', { question }),
  myInquiries:     ()         => api.get('/api/students/my-inquiries'),
};

// ── Predict API ───────────────────────────────────────────────────────────────
export const predictAPI = {
  run:              (studentId, body) => api.post(`/api/predict/${studentId}`, body),
  history:          (studentId)       => api.get(`/api/predict/${studentId}/history`),
  clearHistory:     (studentId)       => api.delete(`/api/predict/${studentId}/history`),
  deletePrediction: (studentId, predictionId) => api.delete(`/api/predict/${studentId}/history/${predictionId}`),
};

// ── Analytics API ─────────────────────────────────────────────────────────────
export const analyticsAPI = {
  overview:         ()  => api.get('/api/analytics/overview'),
  atRisk:           ()  => api.get('/api/analytics/at-risk'),
  attendance:       ()  => api.get('/api/analytics/attendance'),
  subjects:         ()  => api.get('/api/analytics/subjects'),
  trends:           ()  => api.get('/api/analytics/trends'),
  predSummary:      ()  => api.get('/api/analytics/predictions/summary'),
  studentAnalytics: (id) => api.get(`/api/analytics/student/${id}`),
};

// ── Feedback API ──────────────────────────────────────────────────────────────
export const feedbackAPI = {
  send:          (data)      => api.post('/api/feedback', data),
  getForStudent: (studentId) => api.get(`/api/feedback/student/${studentId}`),
  getByTeacher:  ()          => api.get('/api/feedback/teacher'),
  getMy:         ()          => api.get('/api/feedback/my'),            // Student inbox
  markRead:      (id)        => api.put(`/api/feedback/${id}/read`),
};

// ── Connect API ───────────────────────────────────────────────────────────────
export const connectAPI = {
  sendRequest:  (teacherUniqueId) => api.post('/api/connect/request', { teacherUniqueId }),
  myConnections: ()               => api.get('/api/connect/my'),
  pending:       ()               => api.get('/api/connect/pending'),
  connected:     ()               => api.get('/api/connect/connected'),
  approve:       (studentDocId, connectionId) =>
    api.post(`/api/connect/approve/${studentDocId}/${connectionId}`),
  reject:        (studentDocId, connectionId) =>
    api.post(`/api/connect/reject/${studentDocId}/${connectionId}`),
  disconnect:    (studentDocId, teacherId) =>
    api.delete(`/api/connect/${studentDocId}`, { data: { teacherId } }),
};

// ── Admin API ─────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats:   ()       => api.get('/api/admin/stats'),
  getUsers:   (params) => api.get('/api/admin/users', { params }),
  deleteUser: (id)     => api.delete(`/api/admin/users/${id}`),
  // Inquiry Management
  getInquiries: ()     => api.get('/api/admin/inquiries'),
  replyInquiry: (sid, iid, answer) => api.put(`/api/admin/inquiries/${sid}/${iid}/reply`, { answer }),
};

export default api;
