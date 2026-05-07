import { describe, it, expect } from 'vitest';
import { generateSingleElimination } from './singleElimination';
import { MatchStatus } from '@/types/models';

describe('generateSingleElimination', () => {
  it('should return empty for less than 2 players', () => {
    expect(generateSingleElimination([])).toEqual([]);
    expect(generateSingleElimination(['p1'])).toEqual([]);
  });

  it('should generate 1 match for 2 players', () => {
    const matches = generateSingleElimination(['p1', 'p2']);
    expect(matches).toHaveLength(1);
    expect(matches[0].roundNumber).toBe(1);
    expect(matches[0].player1Id).toBe('p1');
    expect(matches[0].player2Id).toBe('p2');
    expect(matches[0].status).toBe(MatchStatus.PENDING);
  });

  it('should handle 4 players correctly (power of 2)', () => {
    const matches = generateSingleElimination(['p1', 'p2', 'p3', 'p4']);
    expect(matches).toHaveLength(3); // 2 in R1, 1 in R2
    
    const r1Matches = matches.filter(m => m.roundNumber === 1);
    expect(r1Matches).toHaveLength(2);
    
    const r2Matches = matches.filter(m => m.roundNumber === 2);
    expect(r2Matches).toHaveLength(1);
    
    // Check linking
    expect(r1Matches[0].nextMatchNumber).toBe(r2Matches[0].matchNumber);
    expect(r1Matches[1].nextMatchNumber).toBe(r2Matches[0].matchNumber);
  });

  it('should handle 3 players with 1 bye', () => {
    const matches = generateSingleElimination(['p1', 'p2', 'p3']);
    // 3 players -> next power of 2 is 4 -> 1 bye
    // Seeds: 1, 4 (bye), 2, 3
    // R1: p2 vs p3 (Match 1)
    // R2: p1 vs Winner of M1 (Match 2)
    
    expect(matches).toHaveLength(2);
    
    const r1 = matches.filter(m => m.roundNumber === 1);
    expect(r1).toHaveLength(1);
    expect(r1[0].player1Id).toBe('p2');
    expect(r1[0].player2Id).toBe('p3');
    
    const r2 = matches.filter(m => m.roundNumber === 2);
    expect(r2).toHaveLength(1);
    expect(r2[0].player1Id).toBe('p1'); // Seed 1 gets the bye and waits in R2
    expect(r2[0].player2Id).toBeUndefined(); // Waiting for winner of M1
    
    expect(r1[0].nextMatchNumber).toBe(r2[0].matchNumber);
  });

  it('should handle 5 players with 3 byes', () => {
    const matches = generateSingleElimination(['p1', 'p2', 'p3', 'p4', 'p5']);
    // 5 players -> power of 2 is 8 -> 3 byes
    // Seeds: 1, 8(bye), 4, 5, 2, 7(bye), 3, 6(bye)
    // R1: p4 vs p5 (1 match)
    // R2: p1 vs Winner(M1), p2 vs p3 (2 matches)
    // R3: Winner(M2) vs Winner(M3) (1 match)
    // Total: 4 matches
    
    expect(matches).toHaveLength(4);

    const r1 = matches.filter(m => m.roundNumber === 1);
    expect(r1).toHaveLength(1);
    
    const r2 = matches.filter(m => m.roundNumber === 2);
    expect(r2).toHaveLength(2);
    
    const r3 = matches.filter(m => m.roundNumber === 3);
    expect(r3).toHaveLength(1);
  });
});
