import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrgTournaments } from '@/features/tournaments/queries';
import { getOrganization } from '@/features/organizations/queries';
import { TournamentCard } from '@/features/tournaments/components/TournamentCard';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/lib/constants';
import styles from '@/features/organizations/components/Organizations.module.css';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = { title: 'Tournois' };

export default async function TournamentsPage({ params }: { params: Promise<{ orgId: string }> }) {
  const { orgId } = await params;
  const org = await getOrganization(orgId);
  if (!org) notFound();

  const tournaments = await getOrgTournaments(orgId);

  return (
    <div>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Tournois</h1>
          <p className={styles.pageSubtitle}>{org.name} — {tournaments.length} tournoi(s)</p>
        </div>
        <Link href={ROUTES.newTournament(orgId)}>
          <Button>+ Nouveau Tournoi</Button>
        </Link>
      </div>

      {tournaments.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🏆</div>
          <h2 className={styles.emptyTitle}>Aucun tournoi</h2>
          <p className={styles.emptyText}>Créez votre premier tournoi pour cette organisation.</p>
          <Link href={ROUTES.newTournament(orgId)}>
            <Button size="lg">Créer un tournoi</Button>
          </Link>
        </div>
      ) : (
        <div className="stagger-children" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-5)' }}>
          {tournaments.map((t) => (
            <TournamentCard key={t.id} tournament={t} orgId={orgId} />
          ))}
        </div>
      )}
    </div>
  );
}
