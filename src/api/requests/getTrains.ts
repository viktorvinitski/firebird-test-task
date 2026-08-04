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

export function getTrains(params: GetTrainsParams = {}): Promise<GetTrainsResponse> {
  return apiFetch<GetTrainsResponse>('/trains', { params });
}
