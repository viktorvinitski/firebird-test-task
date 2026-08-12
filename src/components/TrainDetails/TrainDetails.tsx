'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { StarFilled, StarOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Flex, Space, Tag, Typography } from 'antd';
import { createBooking, type Booking } from '@/api';
import type { TrainDetailsProps } from './model';
import { BookingContent } from './BookingContent';
import { useSavedTrains } from '@/lib/savedTrains';

export function TrainDetails({ train, error }: TrainDetailsProps) {
  const router = useRouter();
  const [seats, setSeats] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const { isSaved, toggleSaved } = useSavedTrains();
  const [isNavigating, startNavigation] = useTransition();

  if (error || !train) {
    return (
      <Alert
        type="error"
        showIcon
        title="Couldn't load this train"
        description="The API might be slow or temporarily unavailable. Please try again."
        action={
          <Button
            size="small"
            loading={isNavigating}
            onClick={() => startNavigation(() => router.refresh())}
          >
            Retry
          </Button>
        }
      />
    );
  }

  const soldOut = train.seatsLeft === 0;

  const handleBook = async () => {
    setSubmitting(true);
    setBookingError(null);
    try {
      const booking = await createBooking({ trainId: train.id, seats });
      setBooking(booking);
    } catch (bookingError) {
      if (bookingError instanceof Error) {
        setBookingError(bookingError.message);
      }
    } finally {
      setSubmitting(false);
      // Re-fetch the train so the displayed seat count stays accurate,
      // whether the booking succeeded or seats ran out just now.
      router.refresh();
    }
  };

  const onSeatsChange = (value: number) => setSeats(value);

  return (
    <div style={{ maxWidth: 640 }}>
      <Button
        color="default"
        variant="link"
        loading={isNavigating}
        onClick={() => startNavigation(() => router.back())}
      >
        &larr; Back to results
      </Button>

      <Typography.Title level={2}>
        {train.from} → {train.to}
      </Typography.Title>

      <Flex vertical gap="middle">
        <Card>
          <Space orientation="vertical">
            <Typography.Text strong>{train.trainNumber}</Typography.Text>
            <Typography.Text>
              {train.departureDate} · {train.departureTime}–{train.arrivalTime}
            </Typography.Text>
            <Typography.Text>{train.carriageClass}</Typography.Text>
            <Typography.Text strong style={{ fontSize: 18 }}>
              €{train.price} <Typography.Text type="secondary">/ seat</Typography.Text>
            </Typography.Text>
            <Tag color={soldOut ? 'red' : 'green'}>
              {soldOut ? 'Sold out' : `${train.seatsLeft} seats left`}
            </Tag>
            <Button
              icon={
                isSaved(train.id) ? <StarFilled style={{ color: '#faad14' }} /> : <StarOutlined />
              }
              onClick={() => toggleSaved(train.id)}
            >
              {isSaved(train.id) ? 'Saved for later' : 'Save for later'}
            </Button>
          </Space>
        </Card>

        <BookingContent
          seats={seats}
          booking={booking}
          bookingError={bookingError}
          handleBook={handleBook}
          soldOut={soldOut}
          maxSeats={train.seatsLeft}
          onSeatsChange={onSeatsChange}
          submitting={submitting}
        />
      </Flex>
    </div>
  );
}
