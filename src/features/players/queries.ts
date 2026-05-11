'use server';

import { adminDb } from '@/lib/firebase-admin';
import { auth } from '@/lib/auth';

import { Player } from '@/types/models';

export async function getOrgPlayers(orgId: string): Promise<(Player & { _count: { tournamentPlayers: number; matchesWon: number } })[]> {
  const session = await auth();
  if (!session?.user?.id) return [];

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', orgId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return [];

  const playersSnapshot = await adminDb.collection('players')
    .where('organizationId', '==', orgId)
    .orderBy('lastName', 'asc')
    .get();

  return playersSnapshot.docs.map(doc => ({
    ...(doc.data() as Player),
    id: doc.id,
    _count: { tournamentPlayers: 0, matchesWon: 0 } // Valeurs par défaut pour compatibilité
  }));
}
