import {
  AxiosError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { handleMockRequest } from './mockServer';

const MOCK_LATENCY_MS = 220;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeHeaders(config: InternalAxiosRequestConfig): Record<string, string | undefined> {
  const result: Record<string, string | undefined> = {};
  if (!config.headers) return result;
  const raw =
    typeof config.headers.toJSON === 'function'
      ? config.headers.toJSON()
      : (config.headers as Record<string, unknown>);
  for (const [key, value] of Object.entries(raw)) {
    if (value != null) {
      result[key] = String(value);
    }
  }
  return result;
}

function buildFullUrl(config: InternalAxiosRequestConfig): string {
  const url = config.url ?? '';
  if (!config.params) return url;
  const qs = new URLSearchParams();
  for (const [key, val] of Object.entries(config.params as Record<string, unknown>)) {
    if (val != null && val !== '') {
      qs.set(key, String(val));
    }
  }
  const query = qs.toString();
  if (!query) return url;
  return `${url}${url.includes('?') ? '&' : '?'}${query}`;
}

export const mockAdapter: AxiosAdapter = async (config) => {
  await delay(MOCK_LATENCY_MS);

  const method = config.method ?? 'get';
  const fullUrl = buildFullUrl(config);
  const headers = normalizeHeaders(config);

  const result = handleMockRequest(method, fullUrl, config.data, headers);

  const response: AxiosResponse = {
    data: result.data,
    status: result.status,
    statusText: result.status >= 200 && result.status < 300 ? 'OK' : 'Error',
    headers: result.headers ?? {},
    config,
  };

  if (result.status >= 200 && result.status < 300) {
    return response;
  }

  throw new AxiosError(
    `Request failed with status code ${result.status}`,
    AxiosError.ERR_BAD_REQUEST,
    config,
    undefined,
    response,
  );
};
