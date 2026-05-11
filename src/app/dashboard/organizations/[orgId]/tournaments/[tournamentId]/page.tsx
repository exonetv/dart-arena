import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTournament, getOrgPlayers } from '@/features/tournaments/queries';
import { Badge, getTournamentStatusBadge } from '@/components/ui/Badge';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { tournamentStatusLabels, tournamentTypeLabels, gameModeLabels, formatDateTime } from '@/lib/utils';
import styles from '@/features/tournaments/components/Tournaments.module.css';

import { TournamentActions } from '@/features/tournaments/components/TournamentActions';
import { CheckInButton } from '@/features/tournaments/components/CheckInButton';
import { TournamentTabs } from '@/features/tournaments/components/TournamentTabs';
import { TournamentBracket } from '@/features/tournaments/components/TournamentBracket';

export const metadata: Metadata = { title: 'Détail Tournoi' };

export default async function TournamentDetailPage({ params }: { params: Promise<{ orgId: string; tournamentId: string }> }) {
  const { tournamentId, orgId } = await params;
  const [tournament, orgPlayers] = await Promise.all([
    getTournament(tournamentId),
    getOrgPlayers(orgId)
  ]) as [any, any];
  if (!tournament) notFound();

  const statusBadge = getTournamentStatusBadge(tournament.status);
  const alreadyInIds = (tournament.players as any[]).map((p: any) => p.playerId);

  return (
    <div>
      <div className={styles.detailHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--font-bold)' }}>{tournament.name}</h1>
          <div className={styles.detailMeta}>
            <Badge variant={statusBadge.variant} pulsing={statusBadge.pulsing} dot size="lg">
              {tournamentStatusLabels[tournament.status]}
            </Badge>
            <Badge variant="default">{tournamentTypeLabels[tournament.type]}</Badge>
            <Badge variant="info">{gameModeLabels[tournament.gameMode]}</Badge>
            <Badge variant="default">Best of {tournament.bestOfLegs}</Badge>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <a 
            href={`/dashboard/organizations/${orgId}/tournaments/${tournament.id}/tv`} 
            target="_blank" 
            className="btn btn-outline"
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 'var(--space-2)',
              padding: 'var(--space-2) var(--space-4)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-primary)',
              color: 'var(--color-primary)',
              fontSize: 'var(--text-sm)',
              textDecoration: 'none'
            }}
          >
            📺 Vue TV
          </a>
          <TournamentActions 
            tournamentId={tournament.id} 
            status={tournament.status} 
            orgId={orgId} 
            orgPlayers={orgPlayers}
            alreadyInIds={alreadyInIds}
          />
        </div>
      </div>

      <TournamentTabs 
        info={
          <>
            {tournament.description && (
              <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-8)', fontSize: 'var(--text-sm)' }}>
                {tournament.description}
              </p>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
              {[
                { label: 'Joueurs', value: `${tournament._count.players}/${tournament.maxPlayers}`, icon: '🎯' },
                { label: 'Matchs', value: tournament._count.matches, icon: '⚔️' },
                { label: 'Date', value: tournament.startDate ? formatDateTime(tournament.startDate) : 'Non définie', icon: '📅' },
              ].map((s) => (
                <Card key={s.label}>
                  <CardBody>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-1)' }}>{s.icon}</div>
                      <div style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--font-bold)' }}>{s.value}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>{s.label}</div>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader title="Joueurs inscrits" subtitle={`${tournament.players.length} joueur(s) enregistré(s)`} />
              <CardBody>
                {tournament.players.length === 0 ? (
                  <p style={{ color: 'var(--color-text-tertiary)', textAlign: 'center', padding: 'var(--space-8)' }}>
                    Aucun joueur inscrit pour le moment.
                  </p>
                ) : (
                  <div className={styles.playerList}>
                    {tournament.players.map((tp: any) => (
                      <div key={tp.id} className={styles.playerItem} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                          <div className={styles.playerSeed}>#{tp.seed ?? '–'}</div>
                          <div>
                            <div className={styles.playerName}>{tp.player.firstName} {tp.player.lastName}</div>
                            {tp.player.nickname && <div className={styles.playerNickname}>{tp.player.nickname}</div>}
                          </div>
                        </div>
                        {(tournament.status === 'DRAFT' || tournament.status === 'REGISTRATION') && (
                          <CheckInButton 
                            tournamentId={tournament.id} 
                            playerId={tp.playerId} 
                            initialCheckedIn={tp.checkedIn} 
                          />
                        )}
                        {tournament.status !== 'DRAFT' && tournament.status !== 'REGISTRATION' && (
                          <Badge variant={tp.checkedIn ? 'success' : 'default'}>
                            {tp.checkedIn ? 'Présent' : 'Absent'}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          </>
        }
        bracket={
          <Card>
            <CardBody>
              {tournament.matches.length === 0 ? (
                <p className="text-center opacity-50 py-12">Démarez le tournoi pour générer le tableau.</p>
              ) : (
                <TournamentBracket matches={tournament.matches as any} />
              )}
            </CardBody>
          </Card>
        }
        matches={
          <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
            {tournament.matches.map((m: any) => (
              <Card key={m.id}>
                <CardBody>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-tertiary)' }}>Match #{m.matchNumber} - Round {m.roundNumber}</div>
                    <Badge variant={m.status === 'COMPLETED' ? 'success' : m.status === 'IN_PROGRESS' ? 'info' : 'default'}>
                      {m.status}
                    </Badge>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 'var(--space-8)', padding: 'var(--space-4)' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 'var(--font-bold)' }}>{m.matchPlayers[0]?.player.firstName || '???'}</div>
                      <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 900 }}>{m.matchPlayers[0]?.legsWon ?? 0}</div>
                    </div>
                    <div style={{ opacity: 0.3 }}>VS</div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontWeight: 'var(--font-bold)' }}>{m.matchPlayers[1]?.player.firstName || '???'}</div>
                      <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 900 }}>{m.matchPlayers[1]?.legsWon ?? 0}</div>
                    </div>
                  </div>
                  {m.status !== 'COMPLETED' && (
                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--space-2)' }}>
                      <a href={`/dashboard/organizations/${orgId}/matches/${m.id}/score`} className="btn btn-primary" style={{ textDecoration: 'none', padding: 'var(--space-2) var(--space-6)', borderRadius: 'var(--radius-lg)', background: 'var(--color-primary)', color: 'white' }}>
                        Scanner / Scorger
                      </a>
                    </div>
                  )}
                </CardBody>
              </Card>
            ))}
          </div>
        }
        stats={
          <Card>
            <CardBody>
              <p className="text-center opacity-50 py-12">Statistiques du tournoi en cours de calcul...</p>
            </CardBody>
          </Card>
        }
      />
    </div>
  );
}
