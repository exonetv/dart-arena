import { GameMode } from '@/types/models';

export interface X01Stats {
  average: number; // 3-dart average
  first9Average: number;
  bestLegDarts: number | null;
  highestCheckout: number | null;
  highestScore: number;
  count100plus: number;
  count140plus: number;
  count180: number;
  checkoutPercentage: number | null;
  totalDarts: number;
  totalPoints: number;
}

export interface CricketStats {
  mpr: number; // Marks Per Round
  highestRound: number; // Max marks in a single turn
  bestLegRounds: number | null;
  totalMarks: number;
  totalRounds: number;
}

export interface PlayerPerformance {
  playerId: string;
  name: string;
  x01?: X01Stats;
  cricket?: CricketStats;
  matchesPlayed: number;
  matchesWon: number;
  legsPlayed: number;
  legsWon: number;
}
