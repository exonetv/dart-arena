import { describe, it, expect } from 'vitest';
import { calculateX01Stats, calculateCricketStats, calculateEvolution } from './logic';
import { GameMode } from '@prisma/client';

describe('Statistics Logic', () => {
  describe('calculateX01Stats', () => {
    it('should calculate average correctly', () => {
      const actions = [
        { value: 60, createdAt: new Date() },
        { value: 100, createdAt: new Date() },
        { value: 40, createdAt: new Date() },
      ];
      const stats = calculateX01Stats(actions);
      expect(stats.average).toBeCloseTo(66.67, 1);
      expect(stats.totalPoints).toBe(200);
      expect(stats.totalDarts).toBe(9);
    });

    it('should track high scores', () => {
      const actions = [
        { value: 100, createdAt: new Date() },
        { value: 140, createdAt: new Date() },
        { value: 180, createdAt: new Date() },
      ];
      const stats = calculateX01Stats(actions);
      expect(stats.count100plus).toBe(1);
      expect(stats.count140plus).toBe(1);
      expect(stats.count180).toBe(1);
      expect(stats.highestScore).toBe(180);
    });
  });

  describe('calculateCricketStats', () => {
    it('should calculate MPR correctly', () => {
      const actions = [
        { value: 20, metadata: JSON.stringify({ multiplier: 3 }) }, // T20
        { value: 19, metadata: JSON.stringify({ multiplier: 1 }) }, // S19
      ];
      const stats = calculateCricketStats(actions);
      expect(stats.totalMarks).toBe(4);
      expect(stats.mpr).toBe(4); // 4 marks in 1 round (approx)
    });
  });

  describe('calculateEvolution', () => {
    it('should group actions by day', () => {
      const date1 = new Date('2024-01-01T10:00:00Z');
      const date2 = new Date('2024-01-02T10:00:00Z');
      
      const actions = [
        { value: 60, type: GameMode.G501, createdAt: date1 },
        { value: 90, type: GameMode.G501, createdAt: date2 },
      ];
      
      const evolution = calculateEvolution(actions);
      expect(evolution).toHaveLength(2);
      expect(evolution[0].date).toBe('2024-01-01');
      expect(evolution[0].value).toBe(60);
      expect(evolution[1].date).toBe('2024-01-02');
      expect(evolution[1].value).toBe(90);
    });
  });
});
