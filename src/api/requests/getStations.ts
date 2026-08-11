import { apiFetch } from '../client';
import type { Station } from '../types';

export type GetStationsResponse = Record<string, Station>;
type GetStationsResult = { data: GetStationsResponse | null; error: boolean };

export async function getStations(): Promise<GetStationsResult> {
  let stations: GetStationsResponse | null = null;
  let error = false;
  try {
    stations = await apiFetch<GetStationsResponse>('/stations');
  } catch {
    error = true;
  }

  return { data: stations, error };
}
