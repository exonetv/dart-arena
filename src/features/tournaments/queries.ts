'use server';

import { adminDb } from '@/lib/firebase-admin';
import { auth } from '@/lib/auth';
import { Player } from '@/types/models';

export async function getOrgTournaments(orgId: string) {
  const session = await auth();
  if (!session?.user?.id) return [];

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', orgId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return [];

  const tournamentsSnapshot = await adminDb.collection('tournaments')
    .where('organizationId', '==', orgId)
    .where('status', '!=', 'ARCHIVED')
    .orderBy('status') // Workaround if status != ARCHIVED needs index
    .get();

  // Filtrage manuel pour ARCHIVED car != peut être complexe sans index composite
  const tournaments = tournamentsSnapshot.docs
    .map(doc => ({ id: doc.id, ...doc.data() }))
    .filter((t: any) => t.status !== 'ARCHIVED');

  return tournaments.map((t: any) => ({
    ...t,
    _count: { players: 0, matches: 0 } // Compteurs simplifiés
  }));
}


export async function getOrgPlayers(orgId: string): Promise<Player[]> {
  const session = await auth();
  if (!session?.user?.id) return [];

  const playersSnapshot = await adminDb.collection('players')
    .where('organizationId', '==', orgId)
    .orderBy('lastName', 'asc')
    .get();

  return playersSnapshot.docs.map(doc => {
    const { id, ...data } = doc.data() as any;
    return { id: doc.id, ...data } as Player;
  });
}

export async function getTournament(tournamentId: string) {
  const tournamentDoc = await adminDb.collection('tournaments').doc(tournamentId).get();
  if (!tournamentDoc.exists) return null;
  
  const tournament = { id: tournamentDoc.id, ...tournamentDoc.data() } as any;

  // Récupérer les joueurs du tournoi
  const tpSnapshot = await adminDb.collection('tournament_players')
    .where('tournamentId', '==', tournamentId)
    .orderBy('seed', 'asc')
    .get();

  const players = await Promise.all(tpSnapshot.docs.map(async (doc) => {
    const tp = doc.data();
    const pDoc = await adminDb.collection('players').doc(tp.playerId).get();
    return { ...tp, id: doc.id, player: pDoc.exists ? { id: pDoc.id, ...pDoc.data() } : null };
  }));

  // Récupérer les matchs
  const matchesSnapshot = await adminDb.collection('matches')
    .where('tournamentId', '==', tournamentId)
    .orderBy('roundNumber', 'asc')
    .get();

  const matches = await Promise.all(matchesSnapshot.docs.map(async (doc) => {
    const match = doc.data();
    const mpSnapshot = await adminDb.collection('match_players')
      .where('matchId', '==', doc.id)
      .get();
    
    const matchPlayers = await Promise.all(mpSnapshot.docs.map(async (mpDoc) => {
      const mp = mpDoc.data();
      const pDoc = await adminDb.collection('players').doc(mp.playerId).get();
      return { ...mp, id: mpDoc.id, player: pDoc.exists ? { id: pDoc.id, ...pDoc.data() } : null };
    }));

    return { ...match, id: doc.id, matchPlayers };
  }));

  return {
    ...tournament,
    players,
    matches,
    _count: { players: players.length, matches: matches.length }
  };
}
