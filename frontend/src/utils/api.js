import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const booksAPI = {
  getAll:  (params) => api.get('/books', { params }),
  getOne:  (id)     => api.get(`/books/${id}`),
  create:  (data)   => api.post('/books', data),
  update:  (id, data) => api.put(`/books/${id}`, data),
  delete:  (id)     => api.delete(`/books/${id}`),
};

export const usersAPI = {
  getAll:       (params) => api.get('/users', { params }),
  getOne:       (id)     => api.get(`/users/${id}`),
  create:       (data)   => api.post('/users', data),
  update:       (id, data) => api.put(`/users/${id}`, data),
  delete:       (id)     => api.delete(`/users/${id}`),
  toggleStatus: (id)     => api.put(`/users/${id}/toggle-status`),
};

export const borrowAPI = {
  getAll:  (params) => api.get('/borrow', { params }),
  getStats:(params) => api.get('/borrow/stats', { params }),
  borrow:  (data)   => api.post('/borrow', data),
  return:  (id)     => api.put(`/borrow/return/${id}`),
};

export const analyticsAPI = {
  dashboard: () => api.get('/analytics/dashboard'),
};

export default api;
