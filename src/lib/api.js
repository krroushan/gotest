import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
};

export const ordersAPI = {
  list: () => api.get('/api/orders'),
  get: (id) => api.get(`/api/orders/${id}`),
  create: (data) => api.post('/api/orders', data),
  assignProvider: (id, providerId) => api.patch(`/api/orders/${id}/assign`, { provider_id: providerId }),
  updateStatus: (id, status) => api.patch(`/api/orders/${id}/status`, { status }),
};

export const providersAPI = {
  list: () => api.get('/api/providers'),
  get: (id) => api.get(`/api/providers/${id}`),
  create: (data) => api.post('/api/providers', data),
  update: (id, data) => api.patch(`/api/providers/${id}`, data),
  updateStatus: (id, isActive) => api.patch(`/api/providers/${id}/status`, { is_active: isActive }),
  updateOnline: (id, isOnline) => api.patch(`/api/providers/${id}/online`, { is_online: isOnline }),
};

export const tenantAPI = {
  get: () => api.get('/api/tenant'),
  update: (data) => api.patch('/api/tenant', data),
  updateSettings: (settings) => api.patch('/api/tenant/settings', { settings }),
};

export const superAdminAPI = {
  login: (data) => api.post('/api/super-admin/login', data),
  listTenants: () => api.get('/api/super-admin/tenants'),
  getTenant: (id) => api.get(`/api/super-admin/tenants/${id}`),
  createTenant: (data) => api.post('/api/super-admin/tenants', data),
  updateSubscription: (id, data) => api.patch(`/api/super-admin/tenants/${id}/subscription`, data),
  updateTenantStatus: (id, status) => api.patch(`/api/super-admin/tenants/${id}/status`, { status }),
  getStats: () => api.get('/api/super-admin/stats'),
};

export default api;
