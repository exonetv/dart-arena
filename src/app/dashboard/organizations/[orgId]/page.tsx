import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrganization } from '@/features/organizations/queries';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ROUTES } from '@/lib/constants';
import { orgRoleLabels } from '@/lib/utils';
import styles from '@/features/organizations/components/Organizations.module.css';


export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ orgId: string }> }): Promise<Metadata> {
  const { orgId } = await params;
  const org = await getOrganization(orgId);
  return { title: org?.name || 'Organisation' };
}

export default async function OrgDashboardPage({ params }: { params: Promise<{ orgId: string }> }) {
  const { orgId } = await params;
  const org = await getOrganization(orgId);
  if (!org) notFound();

  const stats = [
    { icon: '🏆', value: org.tournamentCount, label: 'Tournois' },
    { icon: '🎯', value: org.playerCount, label: 'Joueurs' },
    { icon: '👥', value: org.memberCount, label: 'Membres' },
  ];

  const quickActions = [
    { icon: '🏆', title: 'Créer un tournoi', desc: 'Nouveau tournoi de fléchettes', href: ROUTES.newTournament(orgId) },
    { icon: '🎯', title: 'Ajouter un joueur', desc: 'Enregistrer un nouveau joueur', href: ROUTES.newPlayer(orgId) },
    { icon: '👥', title: 'Gérer les membres', desc: 'Inviter ou modifier les rôles', href: ROUTES.members(orgId) },
  ];

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>{org.name}</h1>
          <p className={styles.pageSubtitle}>
            {org.description || 'Aucune description'}
            {' · '}
            <Badge variant="primary" size="sm">{orgRoleLabels[org.role]}</Badge>
          </p>
        </div>
      </div>

      <div className={`${styles.dashGrid} stagger-children`}>
        {stats.map((s) => (
          <Card key={s.label}>
            <CardBody>
              <div className={styles.dashStat}>
                <div className={styles.dashStatIcon}>{s.icon}</div>
                <div className={styles.dashStatValue}>{s.value}</div>
                <div className={styles.dashStatLabel}>{s.label}</div>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--font-semibold)', marginBottom: 'var(--space-4)' }}>
        Actions rapides
      </h2>
      <div className={`${styles.quickActions} stagger-children`}>
        {quickActions.map((a) => (
          <Link key={a.href} href={a.href} className={styles.quickAction}>
            <Card interactive style={{ width: '100%' }}>
              <CardBody>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <div className={styles.quickActionIcon}>{a.icon}</div>
                  <div className={styles.quickActionText}>
                    <h4>{a.title}</h4>
                    <p>{a.desc}</p>
                  </div>
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
