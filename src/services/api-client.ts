import axios from 'axios';

let API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
  API_BASE_URL = 'https://zero-noise-backend.onrender.com/api/v1';
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Crucial for cookies containing HTTP-only refresh tokens
  headers: {
    'Content-Type': 'application/json',
  },
});

export const publicApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let accessToken: string | null = null;
let refreshPromise: Promise<{ accessToken: string }> | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
  if (typeof window !== 'undefined') {
    if (token) {
      localStorage.setItem('has_token', 'true');
    } else {
      localStorage.removeItem('has_token');
    }
  }
};

export const getAccessToken = () => accessToken;

export const executeRefreshToken = async (): Promise<{ accessToken: string }> => {
  if (typeof window !== 'undefined' && localStorage.getItem('session_active') !== 'true') {
    throw new Error('NO_REFRESH_TOKEN');
  }

  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/refresh`,
        {},
        { withCredentials: true }
      );
      const newAccessToken = response.data?.data?.accessToken || response.data?.accessToken;
      if (!newAccessToken) {
        throw new Error('No access token returned from refresh endpoint');
      }
      setAccessToken(newAccessToken);
      return { accessToken: newAccessToken };
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

// Request interceptor to attach token
apiClient.interceptors.request.use(
  (config) => {
    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let onAuthFailure: (() => void) | null = null;
export const registerAuthFailureCallback = (callback: () => void) => {
  onAuthFailure = callback;
};

// Response interceptor to handle token refresh and envelope unwrapping
apiClient.interceptors.response.use(
  (response) => {
    if (
      response.data &&
      typeof response.data === 'object' &&
      'success' in response.data &&
      'data' in response.data
    ) {
      response.data = response.data.data;
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      const sessionActive = typeof window !== 'undefined' && localStorage.getItem('session_active') === 'true';
      if (!sessionActive) {
        setAccessToken(null);
        if (onAuthFailure) onAuthFailure();
        const basePath = typeof window !== 'undefined' && window.location.pathname.startsWith('/zero-noise-frontend') ? '/zero-noise-frontend' : '';
        if (
          typeof window !== 'undefined' &&
          !window.location.pathname.startsWith(`${basePath}/login`) &&
          !window.location.pathname.startsWith(`${basePath}/signup`) &&
          !window.location.pathname.startsWith(`${basePath}/forgot-password`)
        ) {
          window.location.href = `${basePath}/login`;
        }
        return Promise.reject(error);
      }
      originalRequest._retry = true;

      try {
        const { accessToken: newAccessToken } = await executeRefreshToken();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError: any) {
        setAccessToken(null);
        if (onAuthFailure) onAuthFailure();
        const basePath = typeof window !== 'undefined' && window.location.pathname.startsWith('/zero-noise-frontend') ? '/zero-noise-frontend' : '';
        if (
          typeof window !== 'undefined' &&
          !window.location.pathname.startsWith(`${basePath}/login`) &&
          !window.location.pathname.startsWith(`${basePath}/signup`) &&
          !window.location.pathname.startsWith(`${basePath}/forgot-password`)
        ) {
          window.location.href = `${basePath}/login`;
        }
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);
