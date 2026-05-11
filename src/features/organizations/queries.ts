'use server';

import { adminDb } from '@/lib/firebase-admin';
import { auth } from '@/lib/auth';
import { Organization, OrgRole } from '@/types/models';

export async function getUserOrganizations() {
  const session = await auth();
  if (!session?.user?.id) return [];

  const membershipsSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .orderBy('joinedAt', 'asc')
    .get();

  const organizations = await Promise.all(membershipsSnapshot.docs.map(async (mDoc) => {
    const membership = mDoc.data();
    const orgDoc = await adminDb.collection('organizations').doc(membership.organizationId).get();
    
    if (!orgDoc.exists) return null;

    const orgData = orgDoc.data()!;
    
    // Récupération des compteurs
    const [membersCount, playersCount, tournamentsCount] = await Promise.all([
      adminDb.collection('organization_members').where('organizationId', '==', orgDoc.id).count().get(),
      adminDb.collection('players').where('organizationId', '==', orgDoc.id).count().get(),
      adminDb.collection('tournaments').where('organizationId', '==', orgDoc.id).count().get(),
    ]);

    return {
      id: orgDoc.id,
      ...orgData,
      role: membership.role,
      memberCount: membersCount.data().count,
      playerCount: playersCount.data().count,
      tournamentCount: tournamentsCount.data().count,
    };
  }));

  return organizations.filter((org): org is any => !!org);
}

export async function getOrganization(orgId: string) {
  const session = await auth();
  if (!session?.user?.id) return null;

  const membershipSnapshot = await adminDb.collection('organization_members')
    .where('userId', '==', session.user.id)
    .where('organizationId', '==', orgId)
    .limit(1)
    .get();

  if (membershipSnapshot.empty) return null;

  const membership = membershipSnapshot.docs[0].data();
  const orgDoc = await adminDb.collection('organizations').doc(orgId).get();

  if (!orgDoc.exists) return null;

  const orgData = orgDoc.data()!;

  // Récupération des compteurs
  const [membersCount, playersCount, tournamentsCount] = await Promise.all([
    adminDb.collection('organization_members').where('organizationId', '==', orgId).count().get(),
    adminDb.collection('players').where('organizationId', '==', orgId).count().get(),
    adminDb.collection('tournaments').where('organizationId', '==', orgId).count().get(),
  ]);

  return {
    id: orgDoc.id,
    ...orgData,
    role: membership.role,
    memberCount: membersCount.data().count,
    playerCount: playersCount.data().count,
    tournamentCount: tournamentsCount.data().count,
  } as Organization & { role: OrgRole; memberCount: number; playerCount: number; tournamentCount: number };
}

