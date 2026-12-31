import { apiClient, clearCsrfToken, ensureCsrfToken } from './client';
import type {
  ChangePasswordRequest,
  CsrfResponse,
  LoginRequest,
  LoginResponse,
  RefreshResponse,
  RegisterRequest,
  UserProfile,
} from '../types/api';

export const authApi = {
  getCsrf(): Promise<CsrfResponse> {
    return ensureCsrfToken(true);
  },

  async register(payload: RegisterRequest): Promise<UserProfile> {
    await ensureCsrfToken();
    const { data } = await apiClient.post<UserProfile>('/api/v1/auth/register', payload);
    return data;
  },

  async login(payload: LoginRequest): Promise<LoginResponse> {
    await ensureCsrfToken();
    const { data } = await apiClient.post<LoginResponse>('/api/v1/auth/login', payload);
    return data;
  },

  async refresh(): Promise<RefreshResponse> {
    const { data } = await apiClient.post<RefreshResponse>('/api/v1/auth/refresh');
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/api/v1/auth/logout');
    clearCsrfToken();
  },

  async me(): Promise<UserProfile> {
    const { data } = await apiClient.get<UserProfile>('/api/v1/auth/me');
    return data;
  },

  async changePassword(payload: ChangePasswordRequest): Promise<void> {
    await apiClient.put('/api/v1/auth/password', payload);
    clearCsrfToken();
  },
};
