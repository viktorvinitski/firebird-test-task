import { apiFetch } from '../client';

export interface ResetSeatsResponse {
  status: string;
  message: string;
}

/** Testing helper — restores all trains' `seatsLeft` to their initial values. */
export function resetSeats(): Promise<ResetSeatsResponse> {
  return apiFetch<ResetSeatsResponse>('/reset', { method: 'POST' });
}
