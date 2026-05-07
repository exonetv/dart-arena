import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrgPlayers } from '@/features/players/queries';
import { getOrganization } from '@/features/organizations/queries';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { getInitials } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import orgStyles from '@/features/organizations/components/Organizations.module.css';
import styles from '@/features/players/components/Players.module.css';
import { PlayerActions } from '@/features/players/components/PlayerActions';

export const metadata: Metadata = { title: 'Joueurs' };

export default async function PlayersPage({ params }: { params: Promise<{ orgId: string }> }) {
  const { orgId } = await params;
  const org = await getOrganization(orgId);
  if (!org) notFound();

  const players = await getOrgPlayers(orgId);

  return (
    <div>
      <div className={orgStyles.pageHeader}>
        <div>
          <h1 className={orgStyles.pageTitle}>Joueurs</h1>
          <p className={orgStyles.pageSubtitle}>{org.name} — {players.length} joueur(s)</p>
        </div>
        <Link href={ROUTES.newPlayer(orgId)}>
          <Button>+ Nouveau Joueur</Button>
        </Link>
      </div>

      {players.length === 0 ? (
        <div className={orgStyles.empty}>
          <div className={orgStyles.emptyIcon}>🎯</div>
          <h2 className={orgStyles.emptyTitle}>Aucun joueur</h2>
          <p className={orgStyles.emptyText}>Ajoutez votre premier joueur à cette organisation.</p>
          <Link href={ROUTES.newPlayer(orgId)}>
            <Button size="lg">Ajouter un joueur</Button>
          </Link>
        </div>
      ) : (
        <div className={`${styles.grid} stagger-children`}>
          {players.map((player) => (
            <Card key={player.id} interactive>
              <div className={styles.playerCard} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <div className={styles.playerAvatar}>
                    {getInitials(`${player.firstName} ${player.lastName}`)}
                  </div>
                  <div className={styles.playerInfo}>
                    <h3>{player.firstName} {player.lastName}</h3>
                    {player.nickname && <p>&quot;{player.nickname}&quot;</p>}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-2)' }}>
                  <div className={styles.playerStats} style={{ margin: 0 }}>
                    <span><strong>{player._count.tournamentPlayers}</strong> tournois</span>
                    <span><strong>{player._count.matchesWon}</strong> victoires</span>
                  </div>
                  <PlayerActions playerId={player.id} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
