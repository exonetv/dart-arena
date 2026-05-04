'use client';

import { Match, Player, MatchPlayer } from '@prisma/client';
import styles from './TournamentBracket.module.css';

interface Props {
  matches: (Match & {
    matchPlayers: (MatchPlayer & {
      player: Player;
    })[];
  })[];
}

export function TournamentBracket({ matches }: Props) {
  // Sort matches into rounds
  const rounds: Record<number, typeof matches> = {};
  matches.forEach(m => {
    if (!rounds[m.roundNumber]) rounds[m.roundNumber] = [];
    rounds[m.roundNumber].push(m);
  });

  const sortedRounds = Object.keys(rounds)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className={styles.bracketContainer}>
      {sortedRounds.map((roundNum) => (
        <div key={roundNum} className={styles.round}>
          <div className={styles.roundHeader}>Tour {roundNum}</div>
          <div className={styles.matches}>
            {rounds[roundNum]
              .sort((a, b) => a.matchNumber - b.matchNumber)
              .map((match) => (
                <div key={match.id} className={styles.matchCard}>
                  {match.matchPlayers.map((mp, idx) => (
                    <div 
                      key={mp.id} 
                      className={`${styles.playerRow} ${match.winnerId === mp.playerId ? styles.winner : ''}`}
                    >
                      <span className={styles.playerName}>
                        {mp.player.firstName} {mp.player.lastName}
                      </span>
                      <span className={styles.score}>{mp.legsWon}</span>
                    </div>
                  ))}
                  {match.matchPlayers.length < 2 && (
                    <div className={styles.playerRow}>
                      <span className={styles.playerName} style={{ opacity: 0.3 }}>En attente...</span>
                      <span className={styles.score}>-</span>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
