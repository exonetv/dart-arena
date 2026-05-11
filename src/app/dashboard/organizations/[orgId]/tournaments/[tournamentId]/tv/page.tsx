import { notFound } from 'next/navigation';
import { getTournament } from '@/features/tournaments/queries';
import { TournamentBracket } from '@/features/tournaments/components/TournamentBracket';
import { Card, CardBody } from '@/components/ui/Card';
import styles from './TVView.module.css';

export default async function TournamentTVPage({ params }: { params: Promise<{ tournamentId: string }> }) {
  const { tournamentId } = await params;
  const tournament = await getTournament(tournamentId) as any;

  if (!tournament) notFound();

  const liveMatches = tournament.matches.filter((m: any) => m.status === 'IN_PROGRESS');

  return (
    <div className={styles.tvContainer}>
      <header className={styles.header}>
        <div className={styles.logo}>DART ARENA</div>
        <h1 className={styles.title}>{tournament.name} - LIVE</h1>
        <div className={styles.time}>{new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
      </header>

      <main className={styles.main}>
        <section className={styles.liveSection}>
          <h2 className={styles.sectionTitle}>Matchs en cours</h2>
          <div className={styles.liveGrid}>
            {liveMatches.length === 0 ? (
              <div className={styles.emptyLive}>En attente du prochain match...</div>
            ) : (
              liveMatches.map((m: any) => (
                <Card key={m.id} className={styles.liveCard}>
                  <CardBody>
                    <div className={styles.liveMatchInfo}>
                      <div className={styles.playerBlock}>
                        <div className={styles.pName}>{m.matchPlayers[0]?.player.firstName}</div>
                        <div className={styles.pScore}>{m.matchPlayers[0]?.legsWon}</div>
                      </div>
                      <div className={styles.vs}>VS</div>
                      <div className={styles.playerBlock}>
                        <div className={styles.pScore}>{m.matchPlayers[1]?.legsWon}</div>
                        <div className={styles.pName}>{m.matchPlayers[1]?.player.firstName}</div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              ))
            )}
          </div>
        </section>

        <section className={styles.bracketSection}>
          <h2 className={styles.sectionTitle}>Tableau du Tournoi</h2>
          <TournamentBracket matches={tournament.matches as any} />
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.ticker}>
          Prochainement: Match #12 - Dupont vs Durand • Match #13 - Martin vs Petit • Ambiance électrique au Dart Arena !
        </div>
      </footer>
    </div>
  );
}
