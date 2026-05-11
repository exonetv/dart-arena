'use server';

import { adminDb } from '@/lib/firebase-admin';
import { calculateX01Stats, calculateCricketStats, calculateEvolution } from './logic';
import { GameMode } from '@/types/models';

export async function getPlayerStats(playerId: string) {
  const actionsSnapshot = await adminDb.collection('score_actions')
    .where('playerId', '==', playerId)
    .orderBy('createdAt', 'asc')
    .get();

  const actions = actionsSnapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
    };
  });

  const x01Actions = (actions as any[]).filter(a => a.type === GameMode.G501 || a.type === GameMode.G301);
  const cricketActions = (actions as any[]).filter(a => a.type === GameMode.CRICKET);
  
  const x01Stats = calculateX01Stats(x01Actions as any);
  const cricketStats = calculateCricketStats(cricketActions as any);
  const evolution = calculateEvolution(actions as any);

  // matchesPlayed: Compter dans match_players
  const mpSnapshot = await adminDb.collection('match_players')
    .where('playerId', '==', playerId)
    .get();
  const matchesPlayed = mpSnapshot.size;

  // matchesWon: Compter dans matches
  const matchesWonSnapshot = await adminDb.collection('matches')
    .where('winnerId', '==', playerId)
    .get();
  const matchesWon = matchesWonSnapshot.size;

  // legsPlayed: Identifiants de leg uniques dans les actions
  const legIds = new Set((actions as any[]).map(a => a.legId));
  const legsPlayed = legIds.size;

  // legsWon: Compter dans legs
  const legsWonSnapshot = await adminDb.collection('legs')
    .where('winnerId', '==', playerId)
    .get();
  const legsWon = legsWonSnapshot.size;

  return {
    playerId,
    x01: x01Stats,
    cricket: cricketStats,
    evolution,
    matchesPlayed,
    matchesWon,
    legsPlayed,
    legsWon,
  };
}

export async function getOrganizationLeaderboard(orgId: string) {
  const playersSnapshot = await adminDb.collection('players')
    .where('organizationId', '==', orgId)
    .get();

  const players = await Promise.all(playersSnapshot.docs.map(async (doc) => {
    const p = { id: doc.id, ...doc.data() } as any;
    
    // Récupérer les actions récentes
    const actionsSnapshot = await adminDb.collection('score_actions')
      .where('playerId', '==', doc.id)
      .orderBy('createdAt', 'desc')
      .limit(100) // Réduit de 500 à 100 pour la performance en NoSQL
      .get();
    
    const scoreActions = actionsSnapshot.docs.map(aDoc => {
      const data = aDoc.data();
      return {
        id: aDoc.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate() : new Date(data.createdAt)
      };
    });

    const matchesWonSnapshot = await adminDb.collection('matches')
      .where('winnerId', '==', doc.id)
      .get();
    
    const legsWonSnapshot = await adminDb.collection('legs')
      .where('winnerId', '==', doc.id)
      .get();

    return {
      ...p,
      scoreActions,
      _count: {
        matchesWon: matchesWonSnapshot.size,
        legsWon: legsWonSnapshot.size
      }
    };
  }));

  return players.map(p => {
    const x01Actions = p.scoreActions.filter((a: any) => a.type !== GameMode.CRICKET);
    const cricketActions = p.scoreActions.filter((a: any) => a.type === GameMode.CRICKET);
    
    const x01 = calculateX01Stats(x01Actions);
    const cricket = calculateCricketStats(cricketActions);

    return {
      id: p.id,
      name: `${p.firstName} ${p.lastName}`,
      nickname: p.nickname,
      avatarUrl: p.avatarUrl,
      matchesWon: p._count.matchesWon,
      legsWon: p._count.legsWon,
      average: x01.average,
      mpr: cricket.mpr
    };
  }).sort((a, b) => b.average - a.average);
}

