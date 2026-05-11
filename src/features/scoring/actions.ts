'use server';

import { adminDb } from '@/lib/firebase-admin';
import { GameMode } from '@/types/models';

export async function getMatchScoringData(matchId: string) {
  const matchDoc = await adminDb.collection('matches').doc(matchId).get();
  if (!matchDoc.exists) return null;
  const match = { id: matchDoc.id, ...matchDoc.data() } as any;

  const tournamentDoc = await adminDb.collection('tournaments').doc(match.tournamentId).get();
  const tournament = tournamentDoc.exists ? { id: tournamentDoc.id, ...tournamentDoc.data() } as any : null;

  const mpSnapshot = await adminDb.collection('match_players')
    .where('matchId', '==', matchId)
    .get();

  const matchPlayers = await Promise.all(mpSnapshot.docs.map(async (mpDoc) => {
    const mp = mpDoc.data();
    const pDoc = await adminDb.collection('players').doc(mp.playerId).get();
    return { ...mp, id: mpDoc.id, player: pDoc.exists ? { id: pDoc.id, ...pDoc.data() } : null };
  }));

  const legsSnapshot = await adminDb.collection('legs')
    .where('matchId', '==', matchId)
    .get();

  const legs = await Promise.all(legsSnapshot.docs.map(async (lDoc) => {
    const leg = lDoc.data();
    const actionsSnapshot = await adminDb.collection('score_actions')
      .where('legId', '==', lDoc.id)
      .get();
    const scoreActions = actionsSnapshot.docs.map(aDoc => ({ id: aDoc.id, ...aDoc.data() }));
    return { ...leg, id: lDoc.id, scoreActions };
  }));

  // Trier les legs par numéro
  (legs as any[]).sort((a, b) => (a.legNumber || 0) - (b.legNumber || 0));

  const currentLeg = (legs as any[]).find(l => !l.completedAt) || legs[legs.length - 1];

  return {
    id: match.id,
    mode: tournament?.gameMode as GameMode,
    currentLegId: currentLeg?.id,
    players: (matchPlayers as any[]).map(mp => ({
      id: mp.playerId,
      name: mp.player ? `${(mp.player as any).firstName} ${(mp.player as any).lastName}` : 'Inconnu',
      legsWon: (legs as any[]).filter(l => l.winnerId === mp.playerId).length
    }))
  };
}

export async function saveScoreAction(data: {
  legId: string;
  playerId: string;
  type: GameMode;
  value: number;
  metadata?: string;
}) {
  const res = await adminDb.collection('score_actions').add({
    ...data,
    createdAt: new Date()
  });
  return { id: res.id };
}

export async function startNewLeg(matchId: string, legNumber: number) {
  const res = await adminDb.collection('legs').add({
    matchId,
    legNumber,
    startedAt: new Date(),
    createdAt: new Date()
  });
  return { id: res.id };
}
