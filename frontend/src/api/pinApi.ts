import { apiClient } from './client';
import type { ChangePinRequest, ChangePinResponse } from '../types/api';

export const pinApi = {
  async changeFirstTimePin(payload: ChangePinRequest): Promise<ChangePinResponse> {
    const { data } = await apiClient.post<ChangePinResponse>('/api/v1/pin/change', payload);
    return data;
  },
};
