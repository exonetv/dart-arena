'use server';

import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { OrgRole } from '@prisma/client';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const createOrgSchema = z.object({
  name: z.string().min(2, 'Nom trop court').max(100),
  description: z.string().max(500).optional(),
});

export async function createOrganization(_prevState: any, formData: FormData) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const raw = {
    name: formData.get('name'),
    description: formData.get('description') || undefined,
  };

  const parsed = createOrgSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const slug = slugify(parsed.data.name);

  const existing = await prisma.organization.findUnique({ where: { slug } });
  if (existing) {
    return { error: 'Une organisation avec ce nom existe déjà' };
  }

  const org = await prisma.organization.create({
    data: {
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      members: {
        create: {
          userId: session.user.id,
          role: OrgRole.OWNER,
        },
      },
    },
  });

  redirect(`/dashboard/organizations/${org.id}`);
}

export async function deleteOrganization(orgId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  const membership = await prisma.organizationMember.findUnique({
    where: {
      userId_organizationId: {
        userId: session.user.id,
        organizationId: orgId,
      },
    },
  });

  if (!membership || membership.role !== OrgRole.OWNER) {
    return { error: 'Accès refusé' };
  }

  await prisma.organization.delete({ where: { id: orgId } });
  redirect('/dashboard/organizations');
}
