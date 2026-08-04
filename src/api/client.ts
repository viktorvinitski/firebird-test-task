import axios, { type AxiosError, isAxiosError } from 'axios';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'https://train-booking-assignment.onrender.com';

// Timeout and JSON handling live here, under axios — request functions never
// have to set up an AbortController themselves just to guard against a slow API.
const DEFAULT_TIMEOUT_MS = 15_000;

const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: DEFAULT_TIMEOUT_MS,
});

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryParams = Record<string, string | number | boolean | undefined>;

export interface ApiFetchOptions {
  method?: HttpMethod;
  params?: QueryParams;
  body?: unknown;
}

interface ApiErrorPayload {
  error?: string;
}

/**
 * Thrown for both transport failures (network/timeout, status 0) and non-2xx
 * responses (status carries the real HTTP code), so callers can branch on
 * `error.status` (e.g. 404 vs 409) without parsing the response themselves.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly info?: unknown;

  constructor(message: string, status: number, info?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.info = info;
  }
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { method = 'GET', params, body } = options;

  try {
    const response = await httpClient.request<T>({
      url: path,
      method,
      params,
      data: body,
    });
    return response.data;
  } catch (error) {
    if (isAxiosError(error)) {
      const axiosError = error as AxiosError<ApiErrorPayload>;

      if (axiosError.response) {
        const message = axiosError.response.data?.error ?? axiosError.message;
        throw new ApiError(message, axiosError.response.status, axiosError.response.data);
      }
      if (axiosError.code === 'ECONNABORTED') {
        throw new ApiError('Request timed out. Please try again.', 0);
      }
      throw new ApiError('Network error. Please check your connection and try again.', 0);
    }
    throw error;
  }
}
