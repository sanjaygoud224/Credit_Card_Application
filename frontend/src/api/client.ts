import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import { mockAdapter } from '../mocks/mockAdapter';
import type { CsrfResponse } from '../types/api';

export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

let inMemoryCsrfToken: string | null = null;
let inMemoryCsrfHeader = 'X-XSRF-TOKEN';
let refreshPromise: Promise<void> | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: () => void): void {
  unauthorizedHandler = handler;
}

export function clearCsrfToken(): void {
  inMemoryCsrfToken = null;
}

function readXsrfCookie(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    'Content-Type': 'application/json',
  },
  ...(USE_MOCKS ? { adapter: mockAdapter } : {}),
});

const rawAuthClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    'Content-Type': 'application/json',
  },
  ...(USE_MOCKS ? { adapter: mockAdapter } : {}),
});

export async function ensureCsrfToken(force = false): Promise<CsrfResponse> {
  if (!force && (inMemoryCsrfToken || (!USE_MOCKS && readXsrfCookie()))) {
    const token = inMemoryCsrfToken ?? readXsrfCookie() ?? '';
    return { headerName: inMemoryCsrfHeader, token };
  }
  const response = await rawAuthClient.get<CsrfResponse>('/api/v1/auth/csrf');
  inMemoryCsrfHeader = response.data.headerName || 'X-XSRF-TOKEN';
  inMemoryCsrfToken = response.data.token;
  return response.data;
}

// Attach X-XSRF-TOKEN on mutating requests
apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const method = (config.method ?? 'get').toUpperCase();
  if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
    const token = USE_MOCKS
      ? inMemoryCsrfToken ?? (await ensureCsrfToken()).token
      : readXsrfCookie() ?? inMemoryCsrfToken ?? (await ensureCsrfToken()).token;
    if (token) {
      config.headers.set(inMemoryCsrfHeader, token);
    }
  }
  return config;
});

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const SKIP_REFRESH_PATHS = [
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/refresh',
  '/api/v1/auth/logout',
  '/api/v1/auth/csrf',
  '/api/v1/pin/change',
];

// On 401: attempt POST /api/v1/auth/refresh once, then retry original request
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalConfig = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const url = originalConfig?.url ?? '';

    const shouldSkip =
      !originalConfig ||
      originalConfig._retry ||
      status !== 401 ||
      SKIP_REFRESH_PATHS.some((p) => url.includes(p));

    if (shouldSkip) {
      return Promise.reject(error);
    }

    originalConfig._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          const csrf = await ensureCsrfToken();
          await rawAuthClient.post(
            '/api/v1/auth/refresh',
            undefined,
            { headers: { [csrf.headerName]: csrf.token } },
          );
        })().finally(() => {
          refreshPromise = null;
        });
      }
      await refreshPromise;
      return apiClient(originalConfig);
    } catch {
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
      return Promise.reject(error);
    }
  },
);
