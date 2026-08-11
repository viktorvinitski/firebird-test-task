import type { Booking, Train } from '@/api';

export interface TrainDetailsProps {
  train: Train | null;
  error?: boolean;
}

export interface BookingContentProps {
  seats: number;
  booking: Booking | null;
  bookingError: string | null;
  soldOut: boolean;
  maxSeats: number;
  onSeatsChange: (value: number) => void;
  handleBook: () => void;
  submitting: boolean;
}
