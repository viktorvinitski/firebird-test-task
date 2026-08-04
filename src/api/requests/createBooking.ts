import { apiFetch } from '../client';

export interface CreateBookingBody {
  trainId: string;
  /** Number of seats to book; API defaults this when omitted. */
  seats?: number;
}

export interface Booking {
  id: string;
  trainId: string;
  seats: number;
  seatsLeft: number;
  status: string;
  createdAt: string;
}

/**
 * Throws `ApiError` with `status === 400` for an invalid trainId,
 * or `status === 409` when there aren't enough seats left.
 */
export function createBooking(body: CreateBookingBody): Promise<Booking> {
  return apiFetch<Booking>('/bookings', { method: 'POST', body });
}
