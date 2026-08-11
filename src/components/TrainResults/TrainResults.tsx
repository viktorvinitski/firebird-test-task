'use client';

import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Alert, Button, Empty, List, Pagination, Segmented, Tag, Typography } from 'antd';
import type { TrainResultsProps } from '@/components/TrainResults/model';

export function TrainResults({ result, maxBudget, pageSize }: TrainResultsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setParam = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);
      if (name !== 'page') params.set('page', '1');
      router.push(`${pathname}?${params.toString()}`);
    },
    [pathname, router, searchParams],
  );

  if (result.error) {
    return (
      <Alert
        type="error"
        showIcon
        message="Couldn't load trains"
        description="The API might be slow or temporarily unavailable. Please try again."
        action={
          <Button size="small" onClick={() => router.refresh()}>
            Retry
          </Button>
        }
        style={{ marginTop: 32, maxWidth: 720 }}
      />
    );
  }

  const trains = result.data?.data ?? [];
  const total = result.data?.total ?? 0;
  const filteredTrains =
    maxBudget !== undefined ? trains.filter((train) => train.price <= maxBudget) : trains;

  const sortOrder = searchParams.get('sortOrder') === 'desc' ? 'desc' : 'asc';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const emptyDescription =
    total === 0
      ? 'No trains found for this route and date.'
      : `No trains within your budget of €${maxBudget} on this page. Try another page or raise your budget.`;

  return (
    <div style={{ marginTop: 32, maxWidth: 720 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
          gap: 16,
        }}
      >
        <Typography.Text strong>
          {filteredTrains.length} of {total} train{total === 1 ? '' : 's'}
          {maxBudget !== undefined ? ` (within €${maxBudget})` : ''}
        </Typography.Text>
        <Segmented
          value={sortOrder}
          onChange={(value) => setParam('sortOrder', String(value))}
          options={[
            { label: 'Cheapest first', value: 'asc' },
            { label: 'Most expensive first', value: 'desc' },
          ]}
        />
      </div>

      {filteredTrains.length === 0 ? (
        <Empty description={emptyDescription} />
      ) : (
        <List
          itemLayout="horizontal"
          dataSource={filteredTrains}
          rowKey="id"
          renderItem={(train) => (
            <List.Item>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  width: '100%',
                  gap: 16,
                }}
              >
                <div>
                  <Typography.Text strong>
                    {train.from} → {train.to}
                  </Typography.Text>
                  <br />
                  <Typography.Text type="secondary">
                    {train.trainNumber} · {train.departureDate} · {train.departureTime}–
                    {train.arrivalTime} · {train.carriageClass}
                  </Typography.Text>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Typography.Text strong style={{ fontSize: 16 }}>
                    €{train.price}
                  </Typography.Text>
                  <br />
                  <Tag color={train.seatsLeft > 0 ? 'green' : 'red'}>
                    {train.seatsLeft > 0 ? `${train.seatsLeft} seats left` : 'Sold out'}
                  </Tag>
                </div>
              </div>
            </List.Item>
          )}
        />
      )}

      {total > pageSize && (
        <Pagination
          current={page}
          pageSize={pageSize}
          total={total}
          onChange={(nextPage) => setParam('page', String(nextPage))}
          showSizeChanger={false}
          style={{ marginTop: 16, textAlign: 'right' }}
        />
      )}
    </div>
  );
}
