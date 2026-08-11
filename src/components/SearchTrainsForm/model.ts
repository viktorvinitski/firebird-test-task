import { Dayjs } from 'dayjs';

export const DATE_FORMAT = 'YYYY-MM-DD';

export interface SearchFormInitialValues {
  from?: string;
  to?: string;
  date?: string;
  maxBudget?: string;
}

export interface SearchFormValues {
  from?: string;
  to?: string;
  date?: Dayjs;
  maxBudget?: number;
}
