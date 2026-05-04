'use client';

import { useScoringStore } from '../store/useScoringStore';
import styles from './ScoringHeader.module.css';

export function ScoringHeader() {
  const { players, activePlayerIndex, mode } = useScoringStore();

  return (
    <div className={styles.header}>
      {players.map((player, index) => (
        <div 
          key={player.id} 
          className={`${styles.playerCard} ${index === activePlayerIndex ? styles.active : ''}`}
        >
          <div className={styles.playerName}>{player.name}</div>
          <div className={styles.playerScore}>
            {mode === 'CRICKET' ? player.currentScore : player.currentScore} 
            {/* Note: currentScore is the points for Cricket in my implementation or the remaining score for X01 */}
          </div>
          <div className={styles.legsCount}>Legs: {player.legsWon}</div>
        </div>
      ))}
    </div>
  );
}
