import Link from 'next/link';

export default function TrainNotFound() {
  return (
    <main style={{ padding: 24 }}>
      <h2>Train not found</h2>
      <p>This train may no longer be available. Try starting a new search.</p>
      <Link href="/search">&larr; Back to search</Link>
    </main>
  );
}
