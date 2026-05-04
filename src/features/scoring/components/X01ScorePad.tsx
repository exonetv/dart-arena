'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useScoringStore } from '../store/useScoringStore';
import styles from './ScorePad.module.css';

export function X01ScorePad() {
  const [currentInput, setCurrentInput] = useState('');
  const addScore = useScoringStore(state => state.addX01Score);

  const handleNumberClick = (num: string) => {
    if (currentInput.length >= 3) return;
    const nextValue = currentInput + num;
    if (parseInt(nextValue) > 180) return;
    setCurrentInput(nextValue);
  };

  const handleClear = () => {
    setCurrentInput('');
  };

  const handleEnter = () => {
    const score = parseInt(currentInput) || 0;
    addScore(score);
    setCurrentInput('');
  };

  const handleShortcut = (score: number) => {
    addScore(score);
  };

  return (
    <div className={styles.scorePad}>
      <div className={styles.currentInput}>
        {currentInput || '0'}
      </div>

      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
        <Button
          key={num}
          variant="secondary"
          className={styles.numpadBtn}
          onClick={() => handleNumberClick(num.toString())}
        >
          {num}
        </Button>
      ))}

      <Button
        variant="danger"
        className={styles.numpadBtn}
        onClick={handleClear}
      >
        C
      </Button>
      
      <Button
        variant="secondary"
        className={styles.numpadBtn}
        onClick={() => handleNumberClick('0')}
      >
        0
      </Button>

      <Button
        variant="primary"
        className={`${styles.numpadBtn} ${styles.enterBtn}`}
        onClick={handleEnter}
      >
        OK
      </Button>

      <div className={styles.shortcuts}>
        {[26, 41, 45, 60, 81, 100, 140, 180].map(val => (
          <Button
            key={val}
            variant="outline"
            className={styles.shortcutBtn}
            onClick={() => handleShortcut(val)}
          >
            {val}
          </Button>
        ))}
      </div>
    </div>
  );
}
