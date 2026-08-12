'use client';

import { useCallback, useMemo, useTransition } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { StarFilled, StarOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Empty,
  List,
  Pagination,
  Segmented,
  Space,
  Spin,
  Tag,
  Typography,
} from 'antd';
import type { TrainResultsProps } from './model';
import { useSavedTrains } from '@/lib/savedTrains';
import styles from './TrainResults.module.css';

export function TrainResults({ result, maxBudget, pageSize }: TrainResultsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isSaved, toggleSaved } = useSavedTrains();
  const [isPending, startTransition] = useTransition();

  const setParam = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);
      if (name !== 'page') params.set('page', '1');
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`);
      });
    },
    [pathname, router, searchParams],
  );

  const filteredTrains = useMemo(() => {
    const trains = result.data?.data ?? [];
    return maxBudget ? trains.filter((train) => train.price <= Number(maxBudget)) : trains;
  }, [result.data, maxBudget]);

  // Saved trains bubble to the top; otherwise keep the server's price ordering.
  const sortedTrains = useMemo(
    () => [...filteredTrains].sort((a, b) => Number(isSaved(b.id)) - Number(isSaved(a.id))),
    [filteredTrains, isSaved],
  );

  if (result.error) {
    return (
      <Alert
        type="error"
        showIcon
        title="Couldn't load trains"
        description="The API might be slow or temporarily unavailable. Please try again."
        action={
          <Button
            size="small"
            loading={isPending}
            onClick={() => startTransition(() => router.refresh())}
          >
            Retry
          </Button>
        }
        style={{ marginTop: 32, maxWidth: 720 }}
      />
    );
  }

  const total = result.data?.total ?? 0;
  const sortOrder = searchParams.get('sortOrder');
  const page = Number(searchParams.get('page')) || 1;

  const emptyDescription =
    total === 0
      ? 'No trains found for this route and date.'
      : `No trains within your budget of €${maxBudget} on this page. Try another page or raise your budget.`;

  return (
    <div style={{ marginTop: 32, maxWidth: 720 }}>
      <Spin spinning={isPending}>
        <div className={styles.header}>
          <Typography.Text strong>
            {sortedTrains.length} of {total} train{total === 1 ? '' : 's'}
            {Number(maxBudget) > 0 ? ` (within €${maxBudget})` : ''}
          </Typography.Text>
          <Space>
            <Segmented
              value={sortOrder}
              onChange={(value) => setParam('sortOrder', String(value))}
              options={[
                { label: 'Cheapest first', value: 'asc' },
                { label: 'Most expensive first', value: 'desc' },
              ]}
            />
          </Space>
        </div>

        {sortedTrains.length === 0 ? (
          <Empty description={emptyDescription} />
        ) : (
          <List
            itemLayout="horizontal"
            dataSource={sortedTrains}
            rowKey="id"
            renderItem={(train) => (
              <List.Item className={`${styles.item} ${isSaved(train.id) ? styles.itemSaved : ''}`}>
                <Link href={`/trains/${train.id}`} className={styles.row}>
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
                  <div className={styles.meta}>
                    <Button
                      type="text"
                      size="small"
                      icon={
                        isSaved(train.id) ? (
                          <StarFilled style={{ color: '#faad14' }} />
                        ) : (
                          <StarOutlined />
                        )
                      }
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        toggleSaved(train.id);
                      }}
                    >
                      {isSaved(train.id) ? 'Saved' : 'Save'}
                    </Button>
                    <Typography.Text strong style={{ fontSize: 16 }}>
                      €{train.price}
                    </Typography.Text>
                    <Tag color={train.seatsLeft > 0 ? 'green' : 'red'}>
                      {train.seatsLeft > 0 ? `${train.seatsLeft} seats left` : 'Sold out'}
                    </Tag>
                  </div>
                </Link>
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
            style={{ marginTop: 16 }}
          />
        )}
      </Spin>
    </div>
  );
}
