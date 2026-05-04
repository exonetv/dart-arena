import { GameMode } from '@prisma/client';
import { X01Stats, CricketStats, PlayerPerformance } from './types';

export function calculateX01Stats(actions: { value: number; metadata?: string | null; createdAt: Date }[]): X01Stats {
  let totalPoints = 0;
  let totalDarts = 0;
  let highestScore = 0;
  let count100plus = 0;
  let count140plus = 0;
  let count180 = 0;
  let highestCheckout: number | null = null;
  let first9Points = 0;
  let first9Darts = 0;

  actions.forEach((action, index) => {
    const val = action.value;
    const metadata = action.metadata ? JSON.parse(action.metadata) : {};
    
    totalPoints += val;
    totalDarts += 3; // Assuming 3 darts per turn for simple average

    if (index < 3) { // First 9 darts (3 turns)
      first9Points += val;
      first9Darts += 3;
    }

    if (val >= 180) count180++;
    else if (val >= 140) count140plus++;
    else if (val >= 100) count100plus++;

    if (val > highestScore) highestScore = val;

    if (metadata.isWin) {
      if (highestCheckout === null || val > highestCheckout) {
        highestCheckout = val;
      }
    }
  });

  return {
    average: totalDarts > 0 ? (totalPoints / totalDarts) * 3 : 0,
    first9Average: first9Darts > 0 ? (first9Points / first9Darts) * 3 : 0,
    bestLegDarts: null,
    highestCheckout,
    highestScore,
    count100plus,
    count140plus,
    count180,
    checkoutPercentage: null,
    totalDarts,
    totalPoints,
  };
}

export function calculateCricketStats(actions: { value: number; metadata?: string | null }[]): CricketStats {
  let totalMarks = 0;
  let totalRounds = 0; // We'll infer rounds from hits for now
  let highestRound = 0;

  // Group hits by "turn" would be ideal. 
  // Without turn markers, we'll estimate: 1 round approx = 3 actions or end of leg.
  // Realistically, for MPR, we need the total number of rounds played.
  
  actions.forEach(action => {
    const metadata = action.metadata ? JSON.parse(action.metadata) : {};
    const multiplier = metadata.multiplier || 1;
    totalMarks += multiplier;
  });

  // Placeholder estimation for MPR until we have turn markers
  // If we assume average of 2 hits per round for an active player
  totalRounds = Math.ceil(actions.length / 2); 

  return {
    mpr: totalRounds > 0 ? totalMarks / totalRounds : 0,
    highestRound,
    bestLegRounds: null,
    totalMarks,
    totalRounds,
  };
}

export function calculateEvolution(actions: { value: number; type: GameMode; createdAt: Date }[]) {
  // Group by day or by match
  const points: { date: string; value: number; type: GameMode }[] = [];
  
  // Simple grouping by day for average evolution
  const grouped = actions.reduce((acc, action) => {
    const date = action.createdAt.toISOString().split('T')[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(action);
    return acc;
  }, {} as Record<string, any[]>);

  Object.entries(grouped).forEach(([date, dayActions]) => {
    const x01Actions = dayActions.filter(a => a.type !== GameMode.CRICKET);
    const cricketActions = dayActions.filter(a => a.type === GameMode.CRICKET);

    if (x01Actions.length > 0) {
      const stats = calculateX01Stats(x01Actions);
      points.push({ date, value: stats.average, type: GameMode.G501 });
    }
    if (cricketActions.length > 0) {
      const stats = calculateCricketStats(cricketActions);
      points.push({ date, value: stats.mpr, type: GameMode.CRICKET });
    }
  });

  return points.sort((a, b) => a.date.localeCompare(b.date));
}

