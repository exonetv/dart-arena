import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Badge, getRoleBadge } from '@/components/ui/Badge';
import { getInitials, orgRoleLabels } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import styles from './Organizations.module.css';

interface OrgData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  role: string;
  memberCount: number;
  playerCount: number;
  tournamentCount: number;
}

export function OrgCard({ org }: { org: OrgData }) {
  return (
    <Link href={ROUTES.organization(org.id)} className={styles.orgCard}>
      <Card interactive>
        <div className={styles.orgHeader}>
          <div className={styles.orgAvatar}>{getInitials(org.name)}</div>
          <div className={styles.orgInfo}>
            <h3>{org.name}</h3>
            <p>
              <Badge variant={getRoleBadge(org.role)} size="sm">
                {orgRoleLabels[org.role]}
              </Badge>
            </p>
          </div>
        </div>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{org.tournamentCount}</span>
            <span className={styles.statLabel}>Tournois</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{org.playerCount}</span>
            <span className={styles.statLabel}>Joueurs</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{org.memberCount}</span>
            <span className={styles.statLabel}>Membres</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
