import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getProfile: () => API.get('/auth/profile')
};

export const customerAPI = {
  getAll: (search) => API.get(`/customers${search ? `?search=${search}` : ''}`),
  get: (id) => API.get(`/customers/${id}`),
  create: (data) => API.post('/customers', data),
  update: (id, data) => API.put(`/customers/${id}`, data),
  delete: (id) => API.delete(`/customers/${id}`)
};

export const productAPI = {
  getAll: (search) => API.get(`/products${search ? `?search=${search}` : ''}`),
  get: (id) => API.get(`/products/${id}`),
  create: (data) => API.post('/products', data),
  update: (id, data) => API.put(`/products/${id}`, data),
  delete: (id) => API.delete(`/products/${id}`)
};

export const saleAPI = {
  getAll: (search) => API.get(`/sales${search ? `?search=${search}` : ''}`),
  get: (id) => API.get(`/sales/${id}`),
  create: (data) => API.post('/sales', data),
  update: (id, data) => API.put(`/sales/${id}`, data),
  delete: (id) => API.delete(`/sales/${id}`)
};

export const reportAPI = {
  getDashboard: () => API.get('/reports/dashboard'),
  getDaily: (date) => API.get(`/reports/daily${date ? `?date=${date}` : ''}`),
  getWeekly: (start, end) => API.get(`/reports/weekly${start ? `?startDate=${start}&endDate=${end}` : ''}`),
  getMonthly: (year, month) => API.get(`/reports/monthly${year ? `?year=${year}&month=${month}` : ''}`),
  getAllData: () => API.get('/reports/all')
};

export default API;
