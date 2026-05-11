import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrganization } from '@/features/organizations/queries';
import { adminDb } from '@/lib/firebase-admin';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge, getRoleBadge } from '@/components/ui/Badge';
import { orgRoleLabels, getInitials } from '@/lib/utils';
import { OrganizationMember, OrgRole } from '@/types/models';

export const metadata: Metadata = { title: 'Membres' };

export default async function MembersPage({ params }: { params: Promise<{ orgId: string }> }) {
  const { orgId } = await params;
  const org = await getOrganization(orgId);
  if (!org) notFound();

  const membersSnapshot = await adminDb.collection('organization_members')
    .where('organizationId', '==', orgId)
    .orderBy('joinedAt', 'asc')
    .get();

  const members = await Promise.all(membersSnapshot.docs.map(async (mDoc) => {
    const mData = mDoc.data();
    const userDoc = await adminDb.collection('users').doc(mData.userId).get();
    return {
      ...mData,
      id: mDoc.id,
      user: userDoc.exists ? { id: userDoc.id, ...userDoc.data() } : { name: 'Utilisateur inconnu', email: '' }
    } as any;
  }));


  return (
    <div>
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--font-bold)' }}>Membres</h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
          {org.name} — {members.length} membre(s)
        </p>
      </div>

      <Card>
        <CardHeader title="Équipe" subtitle="Les membres de votre organisation" />
        <CardBody>
          <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {members.map((m) => (
              <div key={m.id} style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-4)',
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--radius-lg)',
                transition: 'background var(--transition-fast)',
              }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, var(--color-bg-hover), var(--color-bg-active))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 'var(--text-sm)',
                  fontWeight: 'var(--font-bold)',
                  color: 'var(--color-text-secondary)',
                  flexShrink: 0,
                }}>
                  {m.user.name ? getInitials(m.user.name) : '?'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'var(--font-medium)', fontSize: 'var(--text-sm)' }}>
                    {m.user.name || 'Sans nom'}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
                    {m.user.email}
                  </div>
                </div>
                <Badge variant={getRoleBadge(m.role)} size="sm">
                  {orgRoleLabels[m.role]}
                </Badge>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
