const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'https://train-booking-assignment.onrender.com';

const DEFAULT_TIMEOUT_MS = 15_000;

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryParams = Record<string, string | number | boolean | undefined>;

export interface ApiFetchOptions {
  method?: HttpMethod;
  params?: QueryParams;
  body?: unknown;
  /** Caller-controlled abort signal, e.g. to cancel a request on unmount or on a new search. */
  signal?: AbortSignal;
  /** Safety-net timeout in case the API hangs; defaults to 15s. */
  timeoutMs?: number;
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

function buildUrl(path: string, params?: QueryParams): string {
  const url = new URL(path, API_BASE_URL);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { method = 'GET', params, body, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = options;

  const timeoutController = new AbortController();
  const timeoutId = setTimeout(() => timeoutController.abort(), timeoutMs);
  const requestSignal = signal
    ? AbortSignal.any([signal, timeoutController.signal])
    : timeoutController.signal;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: requestSignal,
    });
  } catch (error) {
    if (signal?.aborted) {
      // Caller cancelled on purpose (e.g. new search superseded this one) — let them handle it.
      throw error;
    }
    if (timeoutController.signal.aborted) {
      throw new ApiError('Request timed out. Please try again.', 0);
    }
    throw new ApiError('Network error. Please check your connection and try again.', 0);
  } finally {
    clearTimeout(timeoutId);
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const payload = isJson ? ((await response.json().catch(() => undefined)) as unknown) : undefined;

  if (!response.ok) {
    const errorMessage = (payload as ApiErrorPayload | undefined)?.error;
    throw new ApiError(
      errorMessage ?? response.statusText ?? 'Request failed',
      response.status,
      payload,
    );
  }

  return payload as T;
}
