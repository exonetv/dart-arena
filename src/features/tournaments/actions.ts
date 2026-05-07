'use server';

import { adminDb } from '@/lib/firebase-admin';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { TournamentType, GameMode, TournamentStatus, OrgRole, MatchStatus } from '@/types/models';

const createTournamentSchema = z.object({
  name: z.string().min(2, 'Nom trop court').max(100),
  description: z.string().max(500).optional(),
  type: z.nativeEnum(TournamentType),
  gameMode: z.nativeEnum(GameMode),
  maxPlayers: z.coerce.number().int().min(2).max(128),
  bestOfLegs: z.coerce.number().int().min(1).max(15),
  startDate: z.string().optional(),
});

export async function createTournament(orgId: string, _prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', orgId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return { error: 'Accès refusé' };
  const membership = membershipSnapshot.docs[0].data();

  if (!([OrgRole.OWNER, OrgRole.ADMIN] as string[]).includes(membership.role)) {
    return { error: 'Accès refusé. Rôle ADMIN minimum requis.' };
  }

  const raw = {
    name: formData.get('name'),
    description: formData.get('description') || undefined,
    type: formData.get('type'),
    gameMode: formData.get('gameMode'),
    maxPlayers: formData.get('maxPlayers'),
    bestOfLegs: formData.get('bestOfLegs'),
    startDate: formData.get('startDate') || undefined,
  };

  const parsed = createTournamentSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const res = await adminDb.collection('tournaments').add({
    ...parsed.data,
    startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : null,
    organizationId: orgId,
    status: TournamentStatus.DRAFT,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  redirect(`/dashboard/organizations/${orgId}/tournaments/${res.id}`);
}

export async function updateTournamentStatus(tournamentId: string, status: TournamentStatus) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournamentDoc = await adminDb.collection('tournaments').doc(tournamentId).get();
  if (!tournamentDoc.exists) return { error: 'Tournoi non trouvé' };
  const tournament = tournamentDoc.data()!;

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', tournament.organizationId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return { error: 'Accès refusé' };
  const membership = membershipSnapshot.docs[0].data();

  if (!([OrgRole.OWNER, OrgRole.ADMIN] as string[]).includes(membership.role)) {
    return { error: 'Accès refusé' };
  }

  await adminDb.collection('tournaments').doc(tournamentId).update({
    status,
    updatedAt: new Date(),
  });
  return { success: true };
}

const updateTournamentSchema = z.object({
  id: z.string(),
  name: z.string().min(2, 'Nom trop court').max(100).optional(),
  description: z.string().max(500).optional(),
  type: z.nativeEnum(TournamentType).optional(),
  gameMode: z.nativeEnum(GameMode).optional(),
  maxPlayers: z.coerce.number().int().min(2).max(128).optional(),
  bestOfLegs: z.coerce.number().int().min(1).max(15).optional(),
  startDate: z.string().optional(),
});

export async function updateTournament(tournamentId: string, _prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournamentDoc = await adminDb.collection('tournaments').doc(tournamentId).get();
  if (!tournamentDoc.exists) return { error: 'Tournoi non trouvé' };
  const tournament = tournamentDoc.data()!;

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', tournament.organizationId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return { error: 'Accès refusé' };
  const membership = membershipSnapshot.docs[0].data();

  if (!([OrgRole.OWNER, OrgRole.ADMIN] as string[]).includes(membership.role)) {
    return { error: 'Accès refusé. Rôle ADMIN minimum requis.' };
  }

  const raw = {
    id: tournamentId,
    name: formData.get('name') || undefined,
    description: formData.get('description') || undefined,
    type: formData.get('type') || undefined,
    gameMode: formData.get('gameMode') || undefined,
    maxPlayers: formData.get('maxPlayers') || undefined,
    bestOfLegs: formData.get('bestOfLegs') || undefined,
    startDate: formData.get('startDate') || undefined,
  };

  const parsed = updateTournamentSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const dataToUpdate: any = {};
  for (const [key, value] of Object.entries(parsed.data)) {
    if (key !== 'id' && value !== undefined) {
      dataToUpdate[key] = key === 'startDate' ? new Date(value as string) : value;
    }
  }
  dataToUpdate.updatedAt = new Date();

  await adminDb.collection('tournaments').doc(tournamentId).update(dataToUpdate);

  redirect(`/dashboard/organizations/${tournament.organizationId}/tournaments/${tournamentId}`);
}

export async function deleteTournament(tournamentId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournamentDoc = await adminDb.collection('tournaments').doc(tournamentId).get();
  if (!tournamentDoc.exists) return { error: 'Tournoi non trouvé' };
  const tournament = tournamentDoc.data()!;

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', tournament.organizationId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return { error: 'Accès refusé' };
  const membership = membershipSnapshot.docs[0].data();

  if (!([OrgRole.OWNER, OrgRole.ADMIN] as string[]).includes(membership.role)) {
    return { error: 'Accès refusé' };
  }

  await adminDb.collection('tournaments').doc(tournamentId).delete();
  
  redirect(`/dashboard/organizations/${tournament.organizationId}/tournaments`);
}

export async function startTournament(tournamentId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournamentDoc = await adminDb.collection('tournaments').doc(tournamentId).get();
  if (!tournamentDoc.exists) return { error: 'Tournoi non trouvé' };
  const tournament = { id: tournamentDoc.id, ...tournamentDoc.data() } as any;

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', tournament.organizationId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return { error: 'Accès refusé' };
  const membership = membershipSnapshot.docs[0].data();

  if (!([OrgRole.OWNER, OrgRole.ADMIN] as string[]).includes(membership.role)) {
    return { error: 'Accès refusé' };
  }

  if (tournament.status !== TournamentStatus.REGISTRATION && tournament.status !== TournamentStatus.DRAFT) {
    return { error: 'Le tournoi ne peut pas être démarré (statut invalide)' };
  }

  const tpSnapshot = await adminDb.collection('tournament_players')
    .where('tournamentId', '==', tournamentId)
    .get();
  
  const playerIds = tpSnapshot.docs.map(doc => doc.data().playerId);
  if (playerIds.length < 2) {
    return { error: 'Il faut au moins 2 joueurs pour démarrer le tournoi' };
  }

  let bracketMatches = [];
  if (tournament.type === TournamentType.SINGLE_ELIMINATION) {
    const { generateSingleElimination } = await import('./logic/singleElimination');
    bracketMatches = generateSingleElimination(playerIds);
  } else if (tournament.type === TournamentType.ROUND_ROBIN) {
    const { generateRoundRobin } = await import('./logic/roundRobin');
    bracketMatches = generateRoundRobin(playerIds);
  } else {
    return { error: 'Type de tournoi non supporté pour le moment' };
  }

  const batch = adminDb.batch();
  
  for (const match of bracketMatches) {
    const matchRef = adminDb.collection('matches').doc();
    batch.set(matchRef, {
      tournamentId,
      roundNumber: match.roundNumber,
      matchNumber: match.matchNumber,
      status: match.status || MatchStatus.PENDING,
      nextMatchNumber: match.nextMatchNumber || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    if (match.player1Id) {
      const mpRef = adminDb.collection('match_players').doc();
      batch.set(mpRef, {
        matchId: matchRef.id,
        playerId: match.player1Id,
        position: 1,
        legsWon: 0,
        createdAt: new Date(),
      });
    }

    if (match.player2Id) {
      const mpRef = adminDb.collection('match_players').doc();
      batch.set(mpRef, {
        matchId: matchRef.id,
        playerId: match.player2Id,
        position: 2,
        legsWon: 0,
        createdAt: new Date(),
      });
    }
  }

  batch.update(adminDb.collection('tournaments').doc(tournamentId), {
    status: TournamentStatus.IN_PROGRESS,
    updatedAt: new Date(),
  });

  await batch.commit();

  redirect(`/dashboard/organizations/${tournament.organizationId}/tournaments/${tournamentId}`);
}

export async function checkInPlayer(tournamentId: string, playerId: string, checkedIn: boolean) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournamentDoc = await adminDb.collection('tournaments').doc(tournamentId).get();
  if (!tournamentDoc.exists) return { error: 'Tournoi non trouvé' };
  const tournament = tournamentDoc.data()!;

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', tournament.organizationId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return { error: 'Accès refusé' };
  const membership = membershipSnapshot.docs[0].data();

  if (!([OrgRole.OWNER, OrgRole.ADMIN, OrgRole.SCORER] as string[]).includes(membership.role)) {
    return { error: 'Accès refusé.' };
  }

  try {
    const tpSnapshot = await adminDb.collection('tournament_players')
      .where('tournamentId', '==', tournamentId)
      .where('playerId', '==', playerId)
      .limit(1)
      .get();
    
    if (tpSnapshot.empty) return { error: 'Joueur non trouvé dans ce tournoi' };
    
    await tpSnapshot.docs[0].ref.update({
      checkedIn,
      updatedAt: new Date(),
    });
    
    return { success: true };
  } catch (err) {
    return { error: 'Erreur lors du check-in du joueur.' };
  }
}

export async function archiveTournament(tournamentId: string) {
  const res = await updateTournamentStatus(tournamentId, TournamentStatus.ARCHIVED);
  if (res.error) return res;
  
  const tournamentDoc = await adminDb.collection('tournaments').doc(tournamentId).get();
  if (tournamentDoc.exists) {
    const tournament = tournamentDoc.data()!;
    redirect(`/dashboard/organizations/${tournament.organizationId}/tournaments`);
  }
  return { success: true };
}

export async function bulkAddPlayersToTournament(tournamentId: string, playerIds: string[]) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournamentDoc = await adminDb.collection('tournaments').doc(tournamentId).get();
  if (!tournamentDoc.exists) return { error: 'Tournoi non trouvé' };
  const tournament = tournamentDoc.data()!;

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', tournament.organizationId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return { error: 'Accès refusé' };
  const membership = membershipSnapshot.docs[0].data();

  if (!([OrgRole.OWNER, OrgRole.ADMIN] as string[]).includes(membership.role)) {
    return { error: 'Accès refusé.' };
  }

  const playersSnapshot = await adminDb.collection('tournament_players')
    .where('tournamentId', '==', tournamentId)
    .get();
  
  const currentCount = playersSnapshot.size;
  if (currentCount + playerIds.length > (tournament.maxPlayers || 32)) {
    return { error: `Limite de ${tournament.maxPlayers || 32} joueurs dépassée.` };
  }

  try {
    const batch = adminDb.batch();
    for (const playerId of playerIds) {
      const existingSnapshot = await adminDb.collection('tournament_players')
        .where('tournamentId', '==', tournamentId)
        .where('playerId', '==', playerId)
        .limit(1)
        .get();
      
      if (existingSnapshot.empty) {
        const tpRef = adminDb.collection('tournament_players').doc();
        batch.set(tpRef, {
          tournamentId,
          playerId,
          checkedIn: false,
          registeredAt: new Date(),
          updatedAt: new Date(),
        });
      }
    }
    await batch.commit();
    return { success: true };
  } catch (err) {
    return { error: "Erreur lors de l'ajout des joueurs." };
  }
}
