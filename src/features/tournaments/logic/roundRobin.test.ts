import { describe, it, expect } from 'vitest';
import { generateRoundRobin } from './roundRobin';
import { MatchStatus } from '@prisma/client';

describe('generateRoundRobin', () => {
  it('should return empty for less than 2 players', () => {
    expect(generateRoundRobin([])).toEqual([]);
    expect(generateRoundRobin(['p1'])).toEqual([]);
  });

  it('should generate correctly for 4 players', () => {
    const matches = generateRoundRobin(['p1', 'p2', 'p3', 'p4']);
    // N(N-1)/2 = 4*3/2 = 6 matches total
    expect(matches).toHaveLength(6);
    
    // 3 rounds
    expect(new Set(matches.map(m => m.roundNumber)).size).toBe(3);
    
    // Each round has 2 matches
    const r1 = matches.filter(m => m.roundNumber === 1);
    expect(r1).toHaveLength(2);
  });

  it('should generate correctly for 3 players (odd number)', () => {
    const matches = generateRoundRobin(['p1', 'p2', 'p3']);
    // 3 players + 1 bye = 4 players
    // 3 rounds.
    // Each round 1 match is played, 1 person has bye.
    // Total 3 matches.
    expect(matches).toHaveLength(3);
    expect(new Set(matches.map(m => m.roundNumber)).size).toBe(3);
    
    const r1 = matches.filter(m => m.roundNumber === 1);
    expect(r1).toHaveLength(1);
    expect(r1[0].player1Id).not.toBe('BYE');
    expect(r1[0].player2Id).not.toBe('BYE');
  });

  it('ensures everyone plays everyone exactly once', () => {
    const players = ['p1', 'p2', 'p3', 'p4', 'p5']; // 5 players
    const matches = generateRoundRobin(players);
    
    // total matches = 5*4/2 = 10
    expect(matches).toHaveLength(10);
    
    const playedPairs = new Set<string>();
    matches.forEach(m => {
      const pair = [m.player1Id, m.player2Id].sort().join('-');
      playedPairs.add(pair);
    });
    
    expect(playedPairs.size).toBe(10);
  });
});
