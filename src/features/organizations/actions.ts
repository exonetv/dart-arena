'use server';

import { adminDb } from '@/lib/firebase-admin';
import { auth } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { OrgRole } from '@/types/models';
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

  // Vérifier si le slug existe déjà
  const existingSnapshot = await adminDb.collection('organizations')
    .where('slug', '==', slug)
    .limit(1)
    .get();

  if (!existingSnapshot.empty) {
    return { error: 'Une organisation avec ce nom existe déjà' };
  }

  const orgRef = adminDb.collection('organizations').doc();
  const memberRef = adminDb.collection('organization_members').doc();

  try {
    await adminDb.runTransaction(async (transaction) => {
      transaction.set(orgRef, {
        name: parsed.data.name,
        slug,
        description: parsed.data.description || null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      transaction.set(memberRef, {
        userId: session.user.id,
        organizationId: orgRef.id,
        role: OrgRole.OWNER,
        joinedAt: new Date(),
      });
    });
  } catch (error) {
    console.error('Erreur lors de la création de l\'organisation:', error);
    return { error: 'Une erreur est survenue lors de la création' };
  }

  redirect(`/dashboard/organizations/${orgRef.id}`);
}

export async function deleteOrganization(orgId: string) {
  const session = await auth();
  if (!session?.user?.id) return { error: 'Non authentifié' };

  // Vérifier le rôle de l'utilisateur
  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', orgId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) {
    return { error: 'Accès refusé' };
  }

  const membership = membershipSnapshot.docs[0].data();
  if (membership.role !== OrgRole.OWNER) {
    return { error: 'Seul le propriétaire peut supprimer l\'organisation' };
  }

  try {
    // Supprimer l'organisation (les membres devront aussi être supprimés pour être propre)
    await adminDb.collection('organizations').doc(orgId).delete();
    
    // Suppression optionnelle des membres (plus propre en Firestore)
    const membersToDelete = await adminDb.collection('organization_members')
      .where('organizationId', '==', orgId)
      .get();
    
    const batch = adminDb.batch();
    membersToDelete.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();

  } catch (error) {
    console.error('Erreur lors de la suppression:', error);
    return { error: 'Erreur lors de la suppression' };
  }

  redirect('/dashboard/organizations');
}
