import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
let csrfToken = null;

const isMutatingMethod = (method) => ['post', 'put', 'patch', 'delete'].includes((method || 'get').toLowerCase());

const isCsrfSkippableUrl = (url = '') =>
  ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password', '/csrf-token'].includes(url);

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

const loadCsrfToken = async (forceRefresh = false) => {
  if (csrfToken && !forceRefresh) return csrfToken;
  const response = await api.get('/csrf-token');
  csrfToken = response.data.csrfToken;
  return csrfToken;
};

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();
  const skipCsrf = isCsrfSkippableUrl(config.url);

  if (isMutatingMethod(method) && !skipCsrf) {
    const token = await loadCsrfToken();
    config.headers = config.headers || {};
    config.headers['csrf-token'] = token;
    config.headers['X-CSRF-Token'] = token;
  }

  return config;
});

// Interceptor de resposta para tratar erros de autenticação
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 403 &&
      originalRequest &&
      isMutatingMethod(originalRequest.method) &&
      !isCsrfSkippableUrl(originalRequest.url) &&
      !originalRequest._csrfRetry
    ) {
      originalRequest._csrfRetry = true;
      csrfToken = null;

      try {
        const token = await loadCsrfToken(true);
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers['csrf-token'] = token;
        originalRequest.headers['X-CSRF-Token'] = token;
        return api.request(originalRequest);
      } catch {
        return Promise.reject(error);
      }
    }

    // Se receber 401, limpa o token e redireciona para login
    if (error.response?.status === 401) {
      localStorage.removeItem('odontocare_token');
      localStorage.removeItem('odontocare_user');
      setAuthToken(null);
      
      // Redireciona para login se não estiver em uma rota de auth
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
