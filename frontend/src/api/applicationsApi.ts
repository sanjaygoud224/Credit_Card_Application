import { apiClient } from './client';
import type {
  ApplicationDetail,
  ApplicationSummary,
  PageResponse,
  SubmitApplicationRequest,
  SubmitApplicationResponse,
} from '../types/api';

export const applicationsApi = {
  async submit(payload: SubmitApplicationRequest): Promise<SubmitApplicationResponse> {
    const { data } = await apiClient.post<SubmitApplicationResponse>('/api/v1/applications', payload);
    return data;
  },

  async list(page = 0, size = 20): Promise<PageResponse<ApplicationSummary>> {
    const { data } = await apiClient.get<PageResponse<ApplicationSummary>>('/api/v1/applications', {
      params: { page, size },
    });
    return data;
  },

  async getById(applicationId: string): Promise<ApplicationDetail> {
    const { data } = await apiClient.get<ApplicationDetail>(
      `/api/v1/applications/${encodeURIComponent(applicationId)}`,
    );
    return data;
  },
};
