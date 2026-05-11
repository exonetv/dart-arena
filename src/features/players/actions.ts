'use server';

import { adminDb } from '@/lib/firebase-admin';
import { auth } from '@/lib/auth';
import { OrgRole } from '@/types/models';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const createPlayerSchema = z.object({
  firstName: z.string().min(1, 'Prénom requis').max(50),
  lastName: z.string().min(1, 'Nom requis').max(50),
  nickname: z.string().max(50).optional(),
});

export async function createPlayer(orgId: string, _prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', orgId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return { error: 'Accès refusé' };
  const membership = membershipSnapshot.docs[0].data();

  if (membership.role === OrgRole.VIEWER) {
    return { error: 'Accès refusé' };
  }

  const raw = {
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    nickname: formData.get('nickname') || undefined,
  };

  const parsed = createPlayerSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  await adminDb.collection('players').add({
    ...parsed.data,
    organizationId: orgId,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  redirect(`/dashboard/organizations/${orgId}/players`);
}

export async function registerPlayerToTournament(tournamentId: string, playerId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournamentDoc = await adminDb.collection('tournaments').doc(tournamentId).get();
  if (!tournamentDoc.exists) return { error: 'Tournoi non trouvé' };
  const tournament = tournamentDoc.data()!;

  const playersSnapshot = await adminDb.collection('tournament_players')
    .where('tournamentId', '==', tournamentId)
    .get();
  
  const count = playersSnapshot.size;
  if (count >= (tournament.maxPlayers || 32)) return { error: 'Tournoi complet' };

  const existingSnapshot = await adminDb.collection('tournament_players')
    .where('tournamentId', '==', tournamentId)
    .where('playerId', '==', playerId)
    .limit(1)
    .get();
  
  if (!existingSnapshot.empty) return { error: 'Joueur déjà inscrit' };

  await adminDb.collection('tournament_players').add({
    tournamentId,
    playerId,
    seed: count + 1,
    checkedIn: false,
    registeredAt: new Date(),
  });

  return { success: true };
}

const updatePlayerSchema = z.object({
  id: z.string(),
  firstName: z.string().min(1, 'Prénom requis').max(50).optional(),
  lastName: z.string().min(1, 'Nom requis').max(50).optional(),
  nickname: z.string().max(50).optional(),
});

export async function updatePlayer(playerId: string, _prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const playerDoc = await adminDb.collection('players').doc(playerId).get();
  if (!playerDoc.exists) return { error: 'Joueur non trouvé' };
  const player = playerDoc.data()!;

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', player.organizationId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return { error: 'Accès refusé' };
  const membership = membershipSnapshot.docs[0].data();

  if (membership.role === OrgRole.VIEWER) {
    return { error: 'Accès refusé' };
  }

  const raw = {
    id: playerId,
    firstName: formData.get('firstName') || undefined,
    lastName: formData.get('lastName') || undefined,
    nickname: formData.get('nickname') || undefined,
  };

  const parsed = updatePlayerSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const dataToUpdate: any = {};
  if (parsed.data.firstName) dataToUpdate.firstName = parsed.data.firstName;
  if (parsed.data.lastName) dataToUpdate.lastName = parsed.data.lastName;
  if (parsed.data.nickname) dataToUpdate.nickname = parsed.data.nickname;
  dataToUpdate.updatedAt = new Date();

  await adminDb.collection('players').doc(playerId).update(dataToUpdate);

  redirect(`/dashboard/organizations/${player.organizationId}/players`);
}

export async function deletePlayer(playerId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const playerDoc = await adminDb.collection('players').doc(playerId).get();
  if (!playerDoc.exists) return { error: 'Joueur non trouvé' };
  const player = playerDoc.data()!;

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', player.organizationId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return { error: 'Accès refusé' };
  const membership = membershipSnapshot.docs[0].data();

  if (membership.role === OrgRole.VIEWER) {
    return { error: 'Accès refusé' };
  }

  await adminDb.collection('players').doc(playerId).delete();
  
  redirect(`/dashboard/organizations/${player.organizationId}/players`);
}

