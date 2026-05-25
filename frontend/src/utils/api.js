import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('stylecart-user') || '{}');
  if (user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('stylecart-user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
};

export const productsAPI = {
  getAll: (params) => API.get('/products', { params }),
  getBySlug: (slug) => API.get(`/products/slug/${slug}`),
  getById: (id) => API.get(`/products/${id}`),
  getCategories: () => API.get('/products/categories'),
  getRelated: (id) => API.get(`/products/related/${id}`),
  createReview: (id, data) => API.post(`/products/${id}/reviews`, data),
};

export const ordersAPI = {
  create: (data) => API.post('/orders', data),
  getMine: () => API.get('/orders/mine'),
  getById: (id) => API.get(`/orders/${id}`),
  pay: (id, data) => API.put(`/orders/${id}/pay`, data),
};

export const usersAPI = {
  toggleWishlist: (productId) => API.post(`/users/wishlist/${productId}`),
  addRecentlyViewed: (productId) => API.post(`/users/recently-viewed/${productId}`),
};

export const couponsAPI = {
  validate: (data) => API.post('/coupons/validate', data),
};

export const aiAPI = {
  getRecommendations: () => API.get('/ai/recommend'),
  getPersonalized: () => API.get('/ai/personalized'),
  search: (query) => API.get('/ai/search', { params: { query } }),
  chatbot: (message) => API.post('/ai/chatbot', { message }),
  getTrending: () => API.get('/ai/trending'),
};

export default API;
