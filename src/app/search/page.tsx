import { getStations } from '@/api';
import { SearchTrainsForm, type SearchFormInitialValues } from '@/components/SearchTrainsForm';
import { getFirstParam } from '@/lib/queryParams';

export default async function SearchPage(props: PageProps<'/search'>) {
  const searchParams = await props.searchParams;

  const initialFormValues: SearchFormInitialValues = {
    from: getFirstParam(searchParams.from),
    to: getFirstParam(searchParams.to),
    date: getFirstParam(searchParams.date),
    maxBudget: getFirstParam(searchParams.maxBudget),
  };

  const { data: stations, error: stationsError } = await getStations();

  return (
    <main style={{ padding: 24 }}>
      <h1>Train Search</h1>
      <SearchTrainsForm
        stations={stations}
        stationsError={stationsError}
        initialValues={initialFormValues}
      />
    </main>
  );
}
