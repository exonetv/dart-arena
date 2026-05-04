import { Metadata } from 'next';
import Link from 'next/link';
import { getUserOrganizations } from '@/features/organizations/queries';
import { OrgCard } from '@/features/organizations/components/OrgCard';
import { Button } from '@/components/ui/Button';
import styles from '@/features/organizations/components/Organizations.module.css';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = { title: 'Organisations' };

export default async function OrganizationsPage() {
  const organizations = await getUserOrganizations();

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Organisations</h1>
          <p className={styles.pageSubtitle}>Gérez vos clubs et associations de fléchettes</p>
        </div>
        <Link href="/dashboard/organizations/new">
          <Button>+ Nouvelle Organisation</Button>
        </Link>
      </div>

      {organizations.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🏢</div>
          <h2 className={styles.emptyTitle}>Aucune organisation</h2>
          <p className={styles.emptyText}>Créez votre première organisation pour commencer à gérer vos tournois.</p>
          <Link href="/dashboard/organizations/new">
            <Button size="lg">Créer une organisation</Button>
          </Link>
        </div>
      ) : (
        <div className={`${styles.grid} stagger-children`}>
          {organizations.map((org) => (
            <OrgCard key={org.id} org={org} />
          ))}
        </div>
      )}
    </div>
  );
}
