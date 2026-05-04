/**
 * Logic for Cricket dart games
 */

export interface PlayerCricketState {
  scores: Record<number, number>; // 15, 16, 17, 18, 19, 20, 25 (Bull)
  points: number;
}

export interface CricketState {
  players: Record<string, PlayerCricketState>;
}

/**
 * Calculates the new Cricket state after a hit.
 * 
 * @param state Current Cricket state
 * @param playerId ID of the player who threw
 * @param value Number hit (15-20 or 25 for Bull)
 * @param multiplier Multiplier (1, 2, or 3)
 * @returns New Cricket state
 */
export function calculateCricket(
  state: CricketState, 
  playerId: string, 
  value: number, 
  multiplier: number
): CricketState {
  // Deep clone to avoid mutations
  const newState = JSON.parse(JSON.stringify(state));
  const player = newState.players[playerId];
  
  // Find opponent
  const opponentId = Object.keys(newState.players).find(id => id !== playerId);
  const opponent = opponentId ? newState.players[opponentId] : null;

  if (!player) return state;

  const currentMarks = player.scores[value] || 0;
  const opponentMarks = opponent ? (opponent.scores[value] || 0) : 0;

  let marksToAdd = multiplier;
  
  // 1. Add marks up to 3
  if (currentMarks < 3) {
    const spaceToOpen = 3 - currentMarks;
    const usedForOpening = Math.min(spaceToOpen, marksToAdd);
    player.scores[value] = currentMarks + usedForOpening;
    marksToAdd -= usedForOpening;
  }

  // 2. Add points if any marks left and opponent hasn't closed it
  if (marksToAdd > 0 && opponentMarks < 3) {
    player.points += (marksToAdd * value);
  }

  return newState;
}

/**
 * Checks if a player has won the Cricket match.
 */
export function checkCricketWin(state: CricketState, playerId: string): boolean {
  const player = state.players[playerId];
  const opponentId = Object.keys(state.players).find(id => id !== playerId);
  const opponent = opponentId ? state.players[opponentId] : null;

  if (!player || !opponent) return false;

  // All numbers must be closed (3 marks)
  const allClosed = [15, 16, 17, 18, 19, 20, 25].every(val => player.scores[val] >= 3);
  
  // Must have more or equal points than opponent
  const pointsLead = player.points >= opponent.points;

  return allClosed && pointsLead;
}
