'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useScoringStore } from '../store/useScoringStore';
import styles from './ScorePad.module.css';

export function CricketScoreGrid() {
  const [multiplier, setMultiplier] = useState(1);
  const addHit = useScoringStore(state => state.addCricketHit);

  const handleHit = (value: number) => {
    addHit(value, multiplier);
    setMultiplier(1); // Reset to single after hit
  };

  const cricketNumbers = [20, 19, 18, 17, 16, 15, 25];

  return (
    <div className={styles.cricketGrid}>
      <div className={styles.multiplierSelector}>
        {[1, 2, 3].map(m => (
          <Button
            key={m}
            variant={multiplier === m ? 'primary' : 'outline'}
            className={`${styles.multiplierBtn} ${multiplier === m ? styles.activeMultiplier : ''}`}
            onClick={() => setMultiplier(m)}
          >
            {m === 1 ? 'Single' : m === 2 ? 'Double' : 'Triple'}
          </Button>
        ))}
      </div>

      {cricketNumbers.map(num => (
        <Button
          key={num}
          variant="secondary"
          className={styles.cricketBtn}
          onClick={() => handleHit(num)}
        >
          {num === 25 ? 'Bull' : num}
        </Button>
      ))}
      
      <Button
        variant="ghost"
        className={styles.cricketBtn}
        onClick={() => useScoringStore.getState().nextPlayer()}
      >
        Next ➔
      </Button>
    </div>
  );
}
