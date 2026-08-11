import { ApiError, apiFetch } from '../client';
import type { Train } from '../types';

type GetTrainResult = { data: Train | null; error: boolean };
type Params = {
  id: string;
  onError?: () => void;
};

/** Throws `ApiError` with `status === 404` when the train doesn't exist. */
export async function getTrain({ id, onError }: Params): Promise<GetTrainResult> {
  let train: Train | null = null;
  let error = false;

  try {
    train = await apiFetch<Train>(`/trains/${encodeURIComponent(id)}`);
  } catch (fetchError) {
    if (fetchError instanceof ApiError && fetchError.status === 404) {
      onError?.();
    }
    error = true;
  }

  return { data: train, error };
}
