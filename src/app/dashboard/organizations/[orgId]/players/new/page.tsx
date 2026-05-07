import { Metadata } from 'next';
import { PlayerForm } from '@/features/players/components/PlayerForm';

export const metadata: Metadata = { title: 'Nouveau Joueur' };

export default async function NewPlayerPage({ params }: { params: Promise<{ orgId: string }> }) {
  const { orgId } = await params;
  return <PlayerForm orgId={orgId} />;
}
