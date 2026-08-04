import { apiFetch } from '../client';
import type { Station } from '../types';

/** Keyed by station id, e.g. `{ berlin: { code: "BER", name: "Berlin", country: "Germany" } }`. */
export type GetStationsResponse = Record<string, Station>;

export function getStations(): Promise<GetStationsResponse> {
  return apiFetch<GetStationsResponse>('/stations');
}
