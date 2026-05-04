'use server';

import { prisma } from '@/lib/prisma';
import { GameMode } from '@prisma/client';

export async function getMatchScoringData(matchId: string) {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      tournament: true,
      matchPlayers: {
        include: {
          player: true
        }
      },
      legs: {
        include: {
          scoreActions: true
        }
      }
    }
  });

  if (!match) return null;

  const currentLeg = match.legs.find(l => !l.completedAt) || match.legs[match.legs.length - 1];

  return {
    id: match.id,
    mode: match.tournament.gameMode,
    currentLegId: currentLeg?.id,
    players: match.matchPlayers.map(mp => ({
      id: mp.player.id,
      name: `${mp.player.firstName} ${mp.player.lastName}`,
      legsWon: match.legs.filter(l => l.winnerId === mp.player.id).length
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
  return await prisma.scoreAction.create({
    data: {
      legId: data.legId,
      playerId: data.playerId,
      type: data.type,
      value: data.value,
      metadata: data.metadata
    }
  });
}

export async function startNewLeg(matchId: string, legNumber: number) {
  return await prisma.leg.create({
    data: {
      matchId,
      legNumber,
      startedAt: new Date()
    }
  });
}
