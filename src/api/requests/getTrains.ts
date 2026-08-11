import { apiFetch } from '../client';
import type { Train } from '../types';

export type GetTrainsSortBy = 'price' | 'departureTime' | 'departureDate' | 'arrivalTime';
export type GetTrainsSortOrder = 'asc' | 'desc';

export interface GetTrainsParams {
  from?: string;
  to?: string;
  date?: string;
  sortBy?: GetTrainsSortBy;
  sortOrder?: GetTrainsSortOrder;
  page?: number;
  limit?: number;
  // Index signature so this satisfies apiFetch's generic QueryParams shape.
  [key: string]: string | number | boolean | undefined;
}

export interface GetTrainsResponse {
  data: Train[];
  total: number;
  page: number;
  limit: number;
}

type GetTrainsResult = { data: GetTrainsResponse | null; error: boolean };

export async function getTrains(params: GetTrainsParams = {}): Promise<GetTrainsResult> {
  let data: GetTrainsResponse | null = null;
  let error = false;
  try {
    data = await apiFetch<GetTrainsResponse>('/trains', { params });
  } catch {
    error = true;
  }

  return { data, error };
}
