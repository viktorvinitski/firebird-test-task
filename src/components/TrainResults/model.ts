import type { GetTrainsResponse } from '@/api';

export interface TrainResultsData {
  data: GetTrainsResponse | null;
  error: boolean;
}

export interface TrainResultsProps {
  result: TrainResultsData;
  maxBudget?: number;
  pageSize: number;
}
