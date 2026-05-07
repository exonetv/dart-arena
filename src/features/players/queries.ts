import { adminDb } from '@/lib/firebase-admin';
import { auth } from '@/lib/auth';

export async function getOrgPlayers(orgId: string) {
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
    id: doc.id,
    ...doc.data(),
    _count: { tournamentPlayers: 0, matchesWon: 0 } // Valeurs par défaut pour compatibilité
  }));
}
