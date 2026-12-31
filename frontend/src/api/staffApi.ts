import { apiClient } from './client';
import type {
  ApplicationStatus,
  PageResponse,
  StaffApplicationDetail,
  StaffApplicationSummary,
  UnlockCardRequest,
  UnlockCardResponse,
} from '../types/api';

export const staffApi = {
  async listApplications(
    params: { status?: ApplicationStatus | ''; page?: number; size?: number } = {},
  ): Promise<PageResponse<StaffApplicationSummary>> {
    const { status, page = 0, size = 20 } = params;
    const { data } = await apiClient.get<PageResponse<StaffApplicationSummary>>(
      '/api/v1/staff/applications',
      {
        params: {
          ...(status ? { status } : {}),
          page,
          size,
        },
      },
    );
    return data;
  },

  async getApplication(applicationId: string): Promise<StaffApplicationDetail> {
    const { data } = await apiClient.get<StaffApplicationDetail>(
      `/api/v1/staff/applications/${encodeURIComponent(applicationId)}`,
    );
    return data;
  },

  async unlockCard(cardId: string, payload: UnlockCardRequest): Promise<UnlockCardResponse> {
    const { data } = await apiClient.post<UnlockCardResponse>(
      `/api/v1/staff/cards/${encodeURIComponent(cardId)}/unlock`,
      payload,
    );
    return data;
  },
};
