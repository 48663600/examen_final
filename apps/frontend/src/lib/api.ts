import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1',
  withCredentials: false,
});

let authToken: string | null = null;

export const setAuthToken = (token?: string) => {
  authToken = token ?? null;
};

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${authToken}`,
    };
  }
  return config;
});

export const toApiError = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: string })?.message;
    return new Error(Array.isArray(message) ? message.join(', ') : message ?? error.message);
  }
  return error instanceof Error ? error : new Error('Unexpected error');
};

export default api;
