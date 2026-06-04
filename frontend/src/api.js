import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
});

function getErrorMessage(err) {
  const detail = err.response?.data?.detail;
  if (Array.isArray(detail)) return detail.map(d => d.msg).join(', ');
  return detail || 'An unexpected error occurred';
}

export { getErrorMessage };

export const customersAPI = {
  getAll: () => API.get('/customers'),
  getById: (id) => API.get(`/customers/${id}`),
  create: (data) => API.post('/customers', data),
  delete: (id) => API.delete(`/customers/${id}`),
};

export const productsAPI = {
  getAll: () => API.get('/products'),
  getById: (id) => API.get(`/products/${id}`),
  create: (data) => API.post('/products', data),
  update: (id, data) => API.put(`/products/${id}`, data),
  delete: (id) => API.delete(`/products/${id}`),
};

export const ordersAPI = {
  getAll: () => API.get('/orders'),
  getById: (id) => API.get(`/orders/${id}`),
  create: (data) => API.post('/orders', data),
  delete: (id) => API.delete(`/orders/${id}`),
};
