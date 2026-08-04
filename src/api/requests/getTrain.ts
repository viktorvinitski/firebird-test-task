import { apiFetch } from '../client';
import type { Train } from '../types';

/** Throws `ApiError` with `status === 404` when the train doesn't exist. */
export function getTrain(id: string): Promise<Train> {
  return apiFetch<Train>(`/trains/${encodeURIComponent(id)}`);
}
