import { prisma } from '@/lib/prisma';
import { calculateX01Stats, calculateCricketStats, calculateEvolution } from './logic';
import { GameMode } from '@prisma/client';

export async function getPlayerStats(playerId: string) {
  const actions = await prisma.scoreAction.findMany({
    where: { playerId },
    include: {
      leg: {
        include: {
          match: true
        }
      }
    },
    orderBy: { createdAt: 'asc' }
  });

  const x01Actions = actions.filter(a => a.type === GameMode.G501 || a.type === GameMode.G301);
  const cricketActions = actions.filter(a => a.type === GameMode.CRICKET);

  const x01Stats = calculateX01Stats(x01Actions);
  const cricketStats = calculateCricketStats(cricketActions);
  const evolution = calculateEvolution(actions);

  const matchesPlayed = await prisma.matchPlayer.count({ where: { playerId } });
  const matchesWon = await prisma.match.count({ where: { winnerId: playerId } });
  
  const legsPlayed = await prisma.scoreAction.groupBy({
    by: ['legId'],
    where: { playerId }
  });
  const legsWon = await prisma.leg.count({ where: { winnerId: playerId } });

  return {
    playerId,
    x01: x01Stats,
    cricket: cricketStats,
    evolution,
    matchesPlayed,
    matchesWon,
    legsPlayed: legsPlayed.length,
    legsWon,
  };
}

export async function getOrganizationLeaderboard(orgId: string) {
  const players = await prisma.player.findMany({
    where: { organizationId: orgId },
    include: {
      _count: {
        select: {
          matchesWon: true,
          legsWon: true
        }
      },
      scoreActions: {
        orderBy: { createdAt: 'desc' },
        take: 500 // Take recent actions to calculate current average
      }
    }
  });

  return players.map(p => {
    const x01Actions = p.scoreActions.filter(a => a.type !== GameMode.CRICKET);
    const cricketActions = p.scoreActions.filter(a => a.type === GameMode.CRICKET);
    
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

