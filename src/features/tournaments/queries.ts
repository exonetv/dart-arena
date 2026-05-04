import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function getOrgTournaments(orgId: string) {
  const session = await auth();
  if (!session?.user?.id) return [];

  // Verify membership
  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: orgId } },
  });
  if (!membership) return [];

  return prisma.tournament.findMany({
    where: { 
      organizationId: orgId,
      status: { not: 'ARCHIVED' }
    },
    include: { _count: { select: { players: true, matches: true } } },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getOrgPlayers(orgId: string) {
  const session = await auth();
  if (!session?.user?.id) return [];

  return prisma.player.findMany({
    where: { organizationId: orgId },
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
  });
}

export async function getTournament(tournamentId: string) {
  return prisma.tournament.findUnique({
    where: { id: tournamentId },
    include: {
      players: { include: { player: true }, orderBy: { seed: 'asc' } },
      matches: { include: { matchPlayers: { include: { player: true } } }, orderBy: [{ roundNumber: 'asc' }, { matchNumber: 'asc' }] },
      _count: { select: { players: true, matches: true } },
    },
  });
}
