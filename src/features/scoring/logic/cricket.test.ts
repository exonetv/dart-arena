import { describe, it, expect } from 'vitest';
import { calculateCricket, CricketState } from './cricket';

describe('calculateCricket', () => {
  const initialState: CricketState = {
    players: {
      'p1': { scores: { 15: 0, 16: 0, 17: 0, 18: 0, 19: 0, 20: 0, 25: 0 }, points: 0 },
      'p2': { scores: { 15: 0, 16: 0, 17: 0, 18: 0, 19: 0, 20: 0, 25: 0 }, points: 0 },
    }
  };

  it('should add marks to a number', () => {
    const newState = calculateCricket(initialState, 'p1', 20, 1);
    expect(newState.players['p1'].scores[20]).toBe(1);
    expect(newState.players['p1'].points).toBe(0);
  });

  it('should open a number after 3 marks', () => {
    const state = { ...initialState };
    state.players['p1'].scores[20] = 2;
    
    const newState = calculateCricket(state, 'p1', 20, 1);
    expect(newState.players['p1'].scores[20]).toBe(3);
    expect(newState.players['p1'].points).toBe(0);
  });

  it('should score points if number is open for player but not for opponent', () => {
    const state = JSON.parse(JSON.stringify(initialState));
    state.players['p1'].scores[20] = 3;
    state.players['p2'].scores[20] = 1;
    
    const newState = calculateCricket(state, 'p1', 20, 1);
    expect(newState.players['p1'].points).toBe(20);
  });

  it('should handle multiplier (Double/Triple)', () => {
    const state = JSON.parse(JSON.stringify(initialState));
    state.players['p1'].scores[20] = 3;
    
    const newState = calculateCricket(state, 'p1', 20, 3);
    expect(newState.players['p1'].points).toBe(60);
  });

  it('should close a number if both have 3 marks', () => {
    const state = JSON.parse(JSON.stringify(initialState));
    state.players['p1'].scores[20] = 3;
    state.players['p2'].scores[20] = 2;
    
    // p2 hits 20
    const newState = calculateCricket(state, 'p2', 20, 1);
    expect(newState.players['p2'].scores[20]).toBe(3);
    
    // Now p1 hits 20 again
    const newState2 = calculateCricket(newState, 'p1', 20, 1);
    expect(newState2.players['p1'].points).toBe(0); // Closed!
  });

  it('should handle partial opening in one throw (e.g. Triple 20 with 1 mark existing)', () => {
    const state = JSON.parse(JSON.stringify(initialState));
    state.players['p1'].scores[20] = 1;
    
    const newState = calculateCricket(state, 'p1', 20, 3);
    expect(newState.players['p1'].scores[20]).toBe(3);
    expect(newState.players['p1'].points).toBe(20); // 1 mark + Triple = 4 marks total. 3 to open, 1 left for points.
  });
});
