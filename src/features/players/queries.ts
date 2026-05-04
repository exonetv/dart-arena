import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function getOrgPlayers(orgId: string) {
  const session = await auth();
  if (!session?.user?.id) return [];

  const membership = await prisma.organizationMember.findUnique({
    where: { userId_organizationId: { userId: session.user.id, organizationId: orgId } },
  });
  if (!membership) return [];

  return prisma.player.findMany({
    where: { organizationId: orgId },
    include: {
      _count: { select: { tournamentPlayers: true, matchesWon: true } },
    },
    orderBy: { lastName: 'asc' },
  });
}
