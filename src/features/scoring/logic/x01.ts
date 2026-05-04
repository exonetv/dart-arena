/**
 * Logic for X01 dart games (301, 501, etc.)
 */

export interface X01Result {
  newScore: number;
  isBust: boolean;
  isWin: boolean;
}

/**
 * Calculates the new score after a turn.
 * 
 * @param currentScore The score before the turn
 * @param inputTotal The total points scored in the turn
 * @returns Result object with new score and status flags
 */
export function calculateX01(currentScore: number, inputTotal: number): X01Result {
  const remaining = currentScore - inputTotal;

  // Win condition: score reaches exactly 0
  if (remaining === 0) {
    return {
      newScore: 0,
      isBust: false,
      isWin: true,
    };
  }

  // Bust condition: 
  // 1. Score goes below 0
  // 2. Score becomes 1 (impossible to finish with a double)
  if (remaining < 0 || remaining === 1) {
    return {
      newScore: currentScore, // Score stays the same
      isBust: true,
      isWin: false,
    };
  }

  // Normal turn
  return {
    newScore: remaining,
    isBust: false,
    isWin: false,
  };
}
