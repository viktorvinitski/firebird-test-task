'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button, DatePicker, Form, InputNumber, notification, Select, Space } from 'antd';
import dayjs from 'dayjs';
import type { GetStationsResponse } from '@/api';
import {
  DATE_FORMAT,
  SearchFormInitialValues,
  SearchFormValues,
} from '@/components/SearchTrainsForm/model';

interface Props {
  stations: GetStationsResponse | null;
  stationsError?: boolean;
  initialValues?: SearchFormInitialValues;
}

export function SearchTrainsForm({ stations, stationsError, initialValues }: Props) {
  const router = useRouter();
  const [form] = Form.useForm<SearchFormValues>();

  const stationOptions = useMemo(() => {
    if (stations) {
      return Object.values(stations).map((station) => ({
        value: station.name,
        label: `${station.name} (${station.country})`,
      }));
    }
    return [];
  }, [stations]);

  const handleFinish = (values: SearchFormValues) => {
    const params = new URLSearchParams();
    params.set('from', values.from);
    params.set('to', values.to);
    if (values.date) {
      params.set('date', values.date.format(DATE_FORMAT));
    }
    if (values.maxBudget) {
      params.set('maxBudget', String(values.maxBudget));
    }
    params.set('sortOrder', 'asc');
    params.set('page', '1');
    router.push(`/search/results?${params.toString()}`);
  };

  useEffect(() => {
    if (stationsError) {
      notification.error({ title: "Couldn't load the list of cities" });
    }
  }, [stationsError]);

  return (
    <Space orientation="vertical" style={{ width: '100%', maxWidth: 480 }} size="middle">
      <Form<SearchFormValues>
        form={form}
        layout="vertical"
        initialValues={{
          from: initialValues?.from,
          to: initialValues?.to,
          date: initialValues?.date ? dayjs(initialValues.date, DATE_FORMAT) : undefined,
          maxBudget: initialValues?.maxBudget ? Number(initialValues.maxBudget) : undefined,
        }}
        onFinish={handleFinish}
      >
        <Form.Item
          name="from"
          label="From"
          rules={[{ required: true, message: 'Select a departure city' }]}
        >
          <Select
            showSearch
            placeholder="Departure city"
            options={stationOptions}
            optionFilterProp="label"
          />
        </Form.Item>

        <Form.Item
          name="to"
          label="To"
          rules={[{ required: true, message: 'Select an arrival city' }]}
        >
          <Select
            showSearch
            placeholder="Arrival city"
            options={stationOptions}
            optionFilterProp="label"
          />
        </Form.Item>

        <Form.Item
          name="date"
          label="Date"
          // rules={[{ required: true, message: 'Select a date' }]}
        >
          <DatePicker style={{ width: '100%' }} format={DATE_FORMAT} />
        </Form.Item>

        <Form.Item
          name="maxBudget"
          label="Maximum budget (EUR)"
          rules={[
            {
              validator: (_, value) => {
                if (value === null || value === undefined || value > 5) {
                  return Promise.resolve();
                }

                return Promise.reject(new Error('Max budget must be more than 5'));
              },
            },
          ]}
        >
          <InputNumber style={{ width: '100%' }} min={0} placeholder="e.g. 80" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" block>
            Search
          </Button>
        </Form.Item>
      </Form>
    </Space>
  );
}
