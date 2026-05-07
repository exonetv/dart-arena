import { getMatchScoringData } from '@/features/scoring/actions';
import { ScoringClient } from './ScoringClient';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{
    orgId: string;
    matchId: string;
  }>;
}

export default async function ScoringPage({ params }: Props) {
  const { orgId, matchId } = await params;
  const matchData = await getMatchScoringData(matchId);

  if (!matchData) {
    notFound();
  }

  return (
    <div className="container mx-auto p-4 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6 text-center">Dart Arena Live</h1>
      <ScoringClient initialData={matchData} />
    </div>
  );
}
