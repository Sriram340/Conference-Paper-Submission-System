import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 30000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('acpsrs_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    if (error.response?.status === 401) {
      localStorage.removeItem('acpsrs_token');
      window.location.href = '/login';
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again.');
    }
    return Promise.reject({ ...error, message });
  }
);

export default api;

// Paper services
export const paperService = {
  getAll: (params) => api.get('/papers', { params }),
  getById: (id) => api.get(`/papers/${id}`),
  submit: (formData) => api.post('/papers', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateStatus: (id, data) => api.put(`/papers/${id}/status`, data),
  assignReviewers: (id, data) => api.post(`/papers/${id}/assign-reviewers`, data),
  getAIAnalysis: (id) => api.get(`/papers/${id}/ai-analysis`),
  withdraw: (id) => api.put(`/papers/${id}/withdraw`),
  download: (id) => api.get(`/papers/${id}/download`),
};

// Review services
export const reviewService = {
  getAll: () => api.get('/reviews'),
  submit: (paperId, data) => api.post(`/reviews/${paperId}`, data),
  getAISuggestions: (paperId) => api.get(`/reviews/${paperId}/ai-suggestions`),
};

// Conference services
export const conferenceService = {
  getAll: () => api.get('/conferences'),
  getById: (id) => api.get(`/conferences/${id}`),
  create: (data) => api.post('/conferences', data),
  update: (id, data) => api.put(`/conferences/${id}`, data),
};

// User services
export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getReviewers: () => api.get('/users/reviewers'),
  getById: (id) => api.get(`/users/${id}`),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Analytics services
export const analyticsService = {
  getDashboard: (params) => api.get('/analytics/dashboard', { params }),
  getAuthorStats: () => api.get('/analytics/author'),
};
