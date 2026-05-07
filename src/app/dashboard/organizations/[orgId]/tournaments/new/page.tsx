import { Metadata } from 'next';
import { TournamentForm } from '@/features/tournaments/components/TournamentForm';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = { title: 'Nouveau Tournoi' };

export default async function NewTournamentPage({ params }: { params: Promise<{ orgId: string }> }) {
  const { orgId } = await params;
  return <TournamentForm orgId={orgId} />;
}
