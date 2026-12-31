import axios from 'axios';
import type { ApiErrorResponse, FieldError } from '../types/api';

export interface ParsedApiError {
  status: number;
  code: string;
  message: string;
  fieldErrors: Record<string, string>;
}

export function parseApiError(error: unknown): ParsedApiError {
  if (axios.isAxiosError<ApiErrorResponse>(error) && error.response?.data) {
    const data = error.response.data;
    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(data.fieldErrors)) {
      for (const fe of data.fieldErrors as FieldError[]) {
        fieldErrors[fe.field] = fe.message;
      }
    }
    return {
      status: data.status ?? error.response.status,
      code: data.code ?? 'UNKNOWN_ERROR',
      message: data.message ?? error.message ?? 'Something went wrong',
      fieldErrors,
    };
  }

  if (error instanceof Error) {
    return {
      status: 0,
      code: 'NETWORK_ERROR',
      message: error.message || 'Network error. Please check your connection.',
      fieldErrors: {},
    };
  }

  return {
    status: 0,
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred.',
    fieldErrors: {},
  };
}
