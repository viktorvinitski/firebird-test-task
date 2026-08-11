import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTrains } from '@/api';
import { TrainResults } from '@/components/TrainResults';
import { getFirstParam } from '@/lib/queryParams';

const PAGE_SIZE = 10;

export default async function SearchResultsPage(props: PageProps<'/search/results'>) {
  const searchParams = await props.searchParams;

  const from = getFirstParam(searchParams.from);
  const to = getFirstParam(searchParams.to);
  const date = getFirstParam(searchParams.date);
  const maxBudgetParam = getFirstParam(searchParams.maxBudget);
  const sortOrder = getFirstParam(searchParams.sortOrder) === 'desc' ? 'desc' : 'asc';
  const page = Math.max(1, Number(getFirstParam(searchParams.page)) || 1);

  if (!from || !to || !date) {
    redirect('/search');
  }

  const trainsResult = await getTrains({
    from,
    to,
    date,
    sortBy: 'price',
    sortOrder,
    page,
    limit: PAGE_SIZE,
  });

  return (
    <main style={{ padding: 24 }}>
      <Link href={`/search`}>&larr; Back to search</Link>
      <h1>
        {from} &rarr; {to}
      </h1>
      <TrainResults
        result={trainsResult}
        maxBudget={maxBudgetParam ? Number(maxBudgetParam) : undefined}
        pageSize={PAGE_SIZE}
      />
    </main>
  );
}
