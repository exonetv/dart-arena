import { notFound } from 'next/navigation';
import { adminDb } from '@/lib/firebase-admin';
import { getPlayerStats } from '@/features/statistics/queries';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { StatsChart } from '@/features/statistics/components/StatsChart';
import styles from './PlayerProfile.module.css';
import { Player } from '@/types/models';

interface Props {
  params: Promise<{
    orgId: string;
    playerId: string;
  }>;
}

export default async function PlayerProfilePage({ params }: Props) {
  const { orgId, playerId } = await params;
  
  const playerDoc = await adminDb.collection('players').doc(playerId).get();
  if (!playerDoc.exists) notFound();

  const playerData = playerDoc.data() as Player;
  const orgDoc = await adminDb.collection('organizations').doc(playerData.organizationId).get();
  const organization = orgDoc.exists 
    ? { id: orgDoc.id, ...(orgDoc.data() as any) } 
    : { id: 'unknown', name: 'Inconnue' };

  const player = {
    ...playerData,
    id: playerDoc.id,
    organization
  };


  const stats = await getPlayerStats(playerId);

  const x01Evolution = stats.evolution
    .filter(e => e.type !== 'CRICKET')
    .map(e => ({ date: e.date, value: e.value }));

  const cricketEvolution = stats.evolution
    .filter(e => e.type === 'CRICKET')
    .map(e => ({ date: e.date, value: e.value }));

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.avatar}>
          {player.firstName[0]}{player.lastName[0]}
        </div>
        <div>
          <h1 className={styles.name}>{player.firstName} {player.lastName}</h1>
          {player.nickname && <p className={styles.nickname}>"{player.nickname}"</p>}
          <Badge variant="info">{player.organization.name}</Badge>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <Card>
          <CardHeader title="Général" />
          <CardBody>
            <div className={styles.statItem}>
              <span>Matchs Joués</span>
              <strong>{stats.matchesPlayed}</strong>
            </div>
            <div className={styles.statItem}>
              <span>Matchs Gagnés</span>
              <strong>{stats.matchesWon} ({stats.matchesPlayed > 0 ? Math.round((stats.matchesWon / stats.matchesPlayed) * 100) : 0}%)</strong>
            </div>
            <div className={styles.statItem}>
              <span>Legs Gagnés</span>
              <strong>{stats.legsWon} / {stats.legsPlayed}</strong>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Stats X01" />
          <CardBody>
            <div className={styles.statItem}>
              <span>Moyenne (3-dart)</span>
              <strong className={styles.highlight}>{stats.x01.average.toFixed(2)}</strong>
            </div>
            <div className={styles.statItem}>
              <span>Moyenne First 9</span>
              <strong>{stats.x01.first9Average.toFixed(2)}</strong>
            </div>
            <div className={styles.statItem}>
              <span>Meilleur Score</span>
              <strong>{stats.x01.highestScore}</strong>
            </div>
            <div className={styles.statItem}>
              <span>Max Checkout</span>
              <strong>{stats.x01.highestCheckout || '-'}</strong>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Stats Cricket" />
          <CardBody>
            <div className={styles.statItem}>
              <span>MPR (Marks Per Round)</span>
              <strong className={styles.highlightCricket}>{stats.cricket.mpr.toFixed(2)}</strong>
            </div>
            <div className={styles.statItem}>
              <span>Total Marks</span>
              <strong>{stats.cricket.totalMarks}</strong>
            </div>
            <div className={styles.statItem}>
              <span>Rounds (Est.)</span>
              <strong>{stats.cricket.totalRounds}</strong>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className={styles.chartSection}>
        <Card>
          <CardHeader title="Évolution des performances" />
          <CardBody className={styles.chartContainer}>
            <div className={styles.chartWrapper}>
              <StatsChart 
                data={x01Evolution} 
                title="Moyenne X01" 
                color="var(--color-primary)" 
              />
            </div>
            <div className={styles.chartWrapper}>
              <StatsChart 
                data={cricketEvolution} 
                title="MPR Cricket" 
                color="var(--color-success)" 
              />
            </div>
          </CardBody>
        </Card>
      </div>

      <Card className="mt-8">
        <CardHeader title="Historique récent" />
        <CardBody>
           <p className="text-center opacity-50 py-8">L'historique des matchs sera affiché ici avec les stats détaillées par leg.</p>
        </CardBody>
      </Card>
    </div>
  );
}

