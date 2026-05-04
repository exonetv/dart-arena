import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

export async function getUserOrganizations() {
  const session = await auth();
  if (!session?.user?.id) return [];

  const memberships = await prisma.organizationMember.findMany({
    where: { userId: session.user.id },
    include: {
      organization: {
        include: {
          _count: {
            select: {
              members: true,
              players: true,
              tournaments: true,
            },
          },
        },
      },
    },
    orderBy: { joinedAt: 'asc' },
  });

  return memberships.map((m) => ({
    ...m.organization,
    role: m.role,
    memberCount: m.organization._count.members,
    playerCount: m.organization._count.players,
    tournamentCount: m.organization._count.tournaments,
  }));
}

export async function getOrganization(orgId: string) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const membership = await prisma.organizationMember.findUnique({
    where: {
      userId_organizationId: {
        userId: session.user.id,
        organizationId: orgId,
      },
    },
    include: {
      organization: {
        include: {
          _count: {
            select: { members: true, players: true, tournaments: true },
          },
        },
      },
    },
  });

  if (!membership) return null;

  return {
    ...membership.organization,
    role: membership.role,
    memberCount: membership.organization._count.members,
    playerCount: membership.organization._count.players,
    tournamentCount: membership.organization._count.tournaments,
  };
}
