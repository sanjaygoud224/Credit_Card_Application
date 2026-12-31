import { apiClient } from './client';
import type { CardCredentialsResponse, CardDetail, CardSummary } from '../types/api';

export const cardsApi = {
  async list(): Promise<CardSummary[]> {
    const { data } = await apiClient.get<CardSummary[]>('/api/v1/cards');
    return data;
  },

  async getById(cardId: string): Promise<CardDetail> {
    const { data } = await apiClient.get<CardDetail>(`/api/v1/cards/${encodeURIComponent(cardId)}`);
    return data;
  },

  async revealCredentialsOnce(applicationId: string): Promise<CardCredentialsResponse> {
    const { data } = await apiClient.post<CardCredentialsResponse>(
      `/api/v1/cards/credentials/${encodeURIComponent(applicationId)}`,
    );
    return data;
  },
};
