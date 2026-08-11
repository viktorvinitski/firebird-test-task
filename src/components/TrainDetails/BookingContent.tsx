'use client';

import { useRouter } from 'next/navigation';
import { Alert, Button, InputNumber, Space } from 'antd';
import { BookingContentProps } from '@/components/TrainDetails/model';

export function BookingContent({
  seats,
  booking,
  bookingError,
  soldOut,
  maxSeats,
  onSeatsChange,
  handleBook,
  submitting,
}: BookingContentProps) {
  const router = useRouter();

  if (booking) {
    return (
      <Alert
        type="success"
        showIcon
        title="Booking confirmed"
        description={`Booking ${booking.id} for ${booking.seats} seat(s). Status: ${booking.status}.`}
      />
    );
  }

  if (soldOut) {
    return (
      <Alert
        type="warning"
        showIcon
        title="This train is sold out"
        description="Please go back and choose another train."
        action={
          <Button size="small" onClick={() => router.back()}>
            Back to results
          </Button>
        }
      />
    );
  }

  return (
    <>
      {bookingError && (
        <Alert type="error" showIcon title={bookingError} style={{ marginBottom: 16 }} />
      )}
      <Space>
        <InputNumber
          min={1}
          max={maxSeats}
          value={seats}
          onChange={(value) => onSeatsChange(Number(value) || 1)}
        />
        <Button type="primary" onClick={handleBook} loading={submitting}>
          Book seats
        </Button>
      </Space>
    </>
  );
}
