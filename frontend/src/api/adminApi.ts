import { apiClient } from './client';
import type {
  AdminUserSummary,
  AuditAction,
  AuditLogEntry,
  CreateStaffUserRequest,
  DashboardSummary,
  PageResponse,
  Role,
  StaffUserMutationResponse,
  UpdateStaffUserRequest,
} from '../types/api';

export const adminApi = {
  async getDashboard(): Promise<DashboardSummary> {
    const { data } = await apiClient.get<DashboardSummary>('/api/v1/admin/dashboard');
    return data;
  },

  async listUsers(
    params: { role?: Role | ''; page?: number; size?: number } = {},
  ): Promise<PageResponse<AdminUserSummary>> {
    const { role, page = 0, size = 20 } = params;
    const { data } = await apiClient.get<PageResponse<AdminUserSummary>>('/api/v1/admin/users', {
      params: {
        ...(role ? { role } : {}),
        page,
        size,
      },
    });
    return data;
  },

  async createStaffUser(payload: CreateStaffUserRequest): Promise<StaffUserMutationResponse> {
    const { data } = await apiClient.post<StaffUserMutationResponse>('/api/v1/admin/users', payload);
    return data;
  },

  async updateStaffUser(
    userId: string,
    payload: UpdateStaffUserRequest,
  ): Promise<StaffUserMutationResponse> {
    const { data } = await apiClient.patch<StaffUserMutationResponse>(
      `/api/v1/admin/users/${encodeURIComponent(userId)}`,
      payload,
    );
    return data;
  },

  async listAuditLogs(
    params: { action?: AuditAction | ''; page?: number; size?: number } = {},
  ): Promise<PageResponse<AuditLogEntry>> {
    const { action, page = 0, size = 20 } = params;
    const { data } = await apiClient.get<PageResponse<AuditLogEntry>>('/api/v1/admin/audit-logs', {
      params: {
        ...(action ? { action } : {}),
        page,
        size,
      },
    });
    return data;
  },
};
