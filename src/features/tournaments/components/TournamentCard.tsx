import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge, getTournamentStatusBadge } from '@/components/ui/Badge';
import { tournamentStatusLabels, tournamentTypeLabels, gameModeLabels, formatDate } from '@/lib/utils';
import styles from './Tournaments.module.css';

interface TournamentData {
  id: string;
  name: string;
  description: string | null;
  type: string;
  status: string;
  gameMode: string;
  maxPlayers: number;
  startDate: Date | null;
  organizationId: string;
  _count: { players: number; matches: number };
}

export function TournamentCard({ tournament, orgId }: { tournament: TournamentData; orgId: string }) {
  const statusBadge = getTournamentStatusBadge(tournament.status);

  return (
    <Link href={`/dashboard/organizations/${orgId}/tournaments/${tournament.id}`} className={styles.tournamentCard}>
      <Card interactive>
        <div className={styles.cardTop}>
          <div className={styles.cardMeta}>
            <Badge variant={statusBadge.variant} pulsing={statusBadge.pulsing} dot>
              {tournamentStatusLabels[tournament.status]}
            </Badge>
            <Badge variant="default" size="sm">{gameModeLabels[tournament.gameMode]}</Badge>
          </div>
          <h3 className={styles.cardTitle}>{tournament.name}</h3>
          {tournament.description && <p className={styles.cardDesc}>{tournament.description}</p>}
        </div>
        <div className={styles.cardStats}>
          <span>🎯 {tournament._count.players}/{tournament.maxPlayers}</span>
          <span>📋 {tournamentTypeLabels[tournament.type]}</span>
          {tournament.startDate && <span>📅 {formatDate(tournament.startDate)}</span>}
        </div>
      </Card>
    </Link>
  );
}
