'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button, notification } from 'antd';
import { resetSeats } from '@/api';

export function ResetDemoDataButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    setLoading(true);
    try {
      await resetSeats();
      notification.success({
        title: 'Seat availability reset',
        description: 'All trains have been restored to their initial seat counts.',
      });
      router.refresh();
    } catch {
      notification.error({ title: "Couldn't reset seat availability" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      size="small"
      loading={loading}
      onClick={handleReset}
      style={{ position: 'fixed', bottom: 16, right: 16, zIndex: 1000 }}
    >
      Reset bookings
    </Button>
  );
}
