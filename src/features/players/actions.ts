'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { OrgRole } from '@prisma/client';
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

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: orgId } },
  });

  if (!membership || membership.role === OrgRole.VIEWER) {
    return { error: 'Accès refusé' };
  }

  const raw = {
    firstName: formData.get('firstName'),
    lastName: formData.get('lastName'),
    nickname: formData.get('nickname') || undefined,
  };

  const parsed = createPlayerSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  await prisma.player.create({
    data: { ...parsed.data, organizationId: orgId },
  });

  redirect(`/dashboard/organizations/${orgId}/players`);
}

export async function registerPlayerToTournament(tournamentId: string, playerId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const tournament = await prisma.tournament.findUnique({ where: { id: tournamentId } });
  if (!tournament) return { error: 'Tournoi non trouvé' };

  const count = await prisma.tournamentPlayer.count({ where: { tournamentId } });
  if (count >= tournament.maxPlayers) return { error: 'Tournoi complet' };

  const existing = await prisma.tournamentPlayer.findUnique({
    where: { tournamentId_playerId: { tournamentId, playerId } },
  });
  if (existing) return { error: 'Joueur déjà inscrit' };

  await prisma.tournamentPlayer.create({
    data: { tournamentId, playerId, seed: count + 1 },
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

  const player = await prisma.player.findUnique({ where: { id: playerId } });
  if (!player) return { error: 'Joueur non trouvé' };

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: player.organizationId } },
  });

  if (!membership || membership.role === OrgRole.VIEWER) {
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

  const dataToUpdate = Object.fromEntries(
    Object.entries(parsed.data).filter(([_, v]) => v !== undefined)
  );
  delete dataToUpdate.id;

  await prisma.player.update({
    where: { id: playerId },
    data: dataToUpdate,
  });

  redirect(`/dashboard/organizations/${player.organizationId}/players`);
}

export async function deletePlayer(playerId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const player = await prisma.player.findUnique({ where: { id: playerId } });
  if (!player) return { error: 'Joueur non trouvé' };

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: player.organizationId } },
  });

  if (!membership || membership.role === OrgRole.VIEWER) {
    return { error: 'Accès refusé' };
  }

  await prisma.player.delete({ where: { id: playerId } });
  
  redirect(`/dashboard/organizations/${player.organizationId}/players`);
}

