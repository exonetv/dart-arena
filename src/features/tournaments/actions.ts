'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { TournamentType, GameMode, TournamentStatus, OrgRole } from '@prisma/client';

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

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: orgId } },
  });

  if (!membership || !([OrgRole.OWNER, OrgRole.ADMIN] as OrgRole[]).includes(membership.role)) {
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

  const tournament = await prisma.tournament.create({
    data: {
      ...parsed.data,
      startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : null,
      organizationId: orgId,
    },
  });

  redirect(`/dashboard/organizations/${orgId}/tournaments/${tournament.id}`);
}

export async function updateTournamentStatus(tournamentId: string, status: TournamentStatus) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
  if (!tournament) return { error: 'Tournoi non trouvé' };

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: tournament.organizationId } },
  });

  if (!membership || !([OrgRole.OWNER, OrgRole.ADMIN] as OrgRole[]).includes(membership.role)) {
    return { error: 'Accès refusé' };
  }

  await prisma.tournament.update({ where: { id: tournamentId }, data: { status } });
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

  const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
  if (!tournament) return { error: 'Tournoi non trouvé' };

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: tournament.organizationId } },
  });

  if (!membership || !([OrgRole.OWNER, OrgRole.ADMIN] as OrgRole[]).includes(membership.role)) {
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

  // filter out undefined fields and remove id
  const dataToUpdate: any = {};
  for (const [key, value] of Object.entries(parsed.data)) {
    if (key !== 'id' && value !== undefined) {
      dataToUpdate[key] = key === 'startDate' ? new Date(value as string) : value;
    }
  }

  await prisma.tournament.update({
    where: { id: tournamentId },
    data: dataToUpdate,
  });

  redirect(`/dashboard/organizations/${tournament.organizationId}/tournaments/${tournament.id}`);
}

export async function deleteTournament(tournamentId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
  if (!tournament) return { error: 'Tournoi non trouvé' };

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: tournament.organizationId } },
  });

  if (!membership || !([OrgRole.OWNER, OrgRole.ADMIN] as OrgRole[]).includes(membership.role)) {
    return { error: 'Accès refusé' };
  }

  await prisma.tournament.delete({ where: { id: tournamentId } });
  
  redirect(`/dashboard/organizations/${tournament.organizationId}/tournaments`);
}

export async function startTournament(tournamentId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournament = await prisma.tournament.findUnique({ 
    where: { id: tournamentId },
    include: { players: true }
  });
  if (!tournament) return { error: 'Tournoi non trouvé' };

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: tournament.organizationId } },
  });

  if (!membership || !([OrgRole.OWNER, OrgRole.ADMIN] as OrgRole[]).includes(membership.role)) {
    return { error: 'Accès refusé' };
  }

  if (tournament.status !== TournamentStatus.REGISTRATION && tournament.status !== TournamentStatus.DRAFT) {
    return { error: 'Le tournoi ne peut pas être démarré (statut invalide)' };
  }

  const playerIds = tournament.players.map(p => p.playerId);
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

  // Transaction to create matches and update status
  await prisma.$transaction(async (tx) => {
    for (const match of bracketMatches) {
      const createdMatch = await tx.match.create({
        data: {
          tournamentId,
          roundNumber: match.roundNumber,
          matchNumber: match.matchNumber,
          status: match.status,
          nextMatchNumber: match.nextMatchNumber,
        }
      });

      if (match.player1Id) {
        await tx.matchPlayer.create({
          data: {
            matchId: createdMatch.id,
            playerId: match.player1Id,
            position: 1,
            legsWon: 0
          }
        });
      }

      if (match.player2Id) {
        await tx.matchPlayer.create({
          data: {
            matchId: createdMatch.id,
            playerId: match.player2Id,
            position: 2,
            legsWon: 0
          }
        });
      }
    }

    await tx.tournament.update({
      where: { id: tournamentId },
      data: { status: TournamentStatus.IN_PROGRESS }
    });
  });

  redirect(`/dashboard/organizations/${tournament.organizationId}/tournaments/${tournament.id}`);
}

export async function checkInPlayer(tournamentId: string, playerId: string, checkedIn: boolean) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
  if (!tournament) return { error: 'Tournoi non trouvé' };

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: tournament.organizationId } },
  });

  if (!membership || !([OrgRole.OWNER, OrgRole.ADMIN, OrgRole.SCORER] as OrgRole[]).includes(membership.role)) {
    return { error: 'Accès refusé.' };
  }

  try {
    await prisma.tournamentPlayer.update({
      where: {
        tournamentId_playerId: {
          tournamentId,
          playerId
        }
      },
      data: {
        checkedIn
      }
    });
    return { success: true };
  } catch (err) {
    return { error: 'Erreur lors du check-in du joueur.' };
  }
}

export async function archiveTournament(tournamentId: string) {
  const res = await updateTournamentStatus(tournamentId, TournamentStatus.ARCHIVED);
  if (res.error) return res;
  
  const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
  if (tournament) {
    redirect(`/dashboard/organizations/${tournament.organizationId}/tournaments`);
  }
  return { success: true };
}

export async function bulkAddPlayersToTournament(tournamentId: string, playerIds: string[]) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
  if (!tournament) return { error: 'Tournoi non trouvé' };

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: tournament.organizationId } },
  });

  if (!membership || !([OrgRole.OWNER, OrgRole.ADMIN] as OrgRole[]).includes(membership.role)) {
    return { error: 'Accès refusé.' };
  }

  const currentCount = await prisma.tournamentPlayer.count({ where: { tournamentId } });
  if (currentCount + playerIds.length > tournament.maxPlayers) {
    return { error: `Limite de ${tournament.maxPlayers} joueurs dépassée.` };
  }

  try {
    await prisma.$transaction(async (tx) => {
      for (const playerId of playerIds) {
        const exists = await tx.tournamentPlayer.findUnique({
          where: { tournamentId_playerId: { tournamentId, playerId } }
        });
        if (!exists) {
          await tx.tournamentPlayer.create({
            data: {
              tournamentId,
              playerId,
              checkedIn: false
            }
          });
        }
      }
    });
    return { success: true };
  } catch (err) {
    return { error: "Erreur lors de l'ajout des joueurs." };
  }
}
