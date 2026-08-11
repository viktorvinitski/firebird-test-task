import { ApiError, apiFetch } from '../client';

export type CreateBookingBody = {
  trainId: string;
  seats: number;
};

export type Booking = {
  id: string;
  trainId: string;
  seats: number;
  seatsLeft: number;
  status: string;
  createdAt: string;
};

/**
 * Throws `ApiError` with `status === 400` for an invalid trainId,
 * or `status === 409` when there aren't enough seats left.
 */
export async function createBooking(body: CreateBookingBody): Promise<Booking> {
  let booking: Booking | null = null;

  try {
    booking = await apiFetch<Booking>('/bookings', { method: 'POST', body });
  } catch (bookingErrorCaught) {
    if (bookingErrorCaught instanceof ApiError && bookingErrorCaught.status === 409) {
      throw new Error('Not enough seats left on this train. Please check other trains.');
    } else if (bookingErrorCaught instanceof ApiError && bookingErrorCaught.status === 400) {
      throw new Error('This train is no longer available.');
    } else {
      throw new Error('Something went wrong. Please try again.');
    }
  }

  return booking;
}
