import { notFound } from 'next/navigation';
import { getTrain } from '@/api';
import { TrainDetails } from '@/components/TrainDetails';

export default async function TrainDetailsPage(props: PageProps<'/trains/[id]'>) {
  const searchParams = await props.params;
  const { data: train, error } = await getTrain({ id: searchParams.id, onError: notFound });

  return (
    <main style={{ padding: 24 }}>
      <TrainDetails train={train} error={error} />
    </main>
  );
}
