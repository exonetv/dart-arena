import { create } from 'zustand';
import { GameMode } from '@prisma/client';
import { calculateX01 } from '../logic/x01';
import { calculateCricket, CricketState } from '../logic/cricket';

export interface ScoreAction {
  id: string;
  playerId: string;
  type: 'X01_TURN' | 'CRICKET_HIT';
  value: number; // Total turn for X01, or number hit for Cricket
  multiplier?: number; // For Cricket
  isBust?: boolean;
  isWin?: boolean;
  timestamp: number;
}

export interface ScoringState {
  matchId: string | null;
  mode: GameMode;
  players: {
    id: string;
    name: string;
    currentScore: number; // For X01
    legsWon: number;
  }[];
  activePlayerIndex: number;
  history: ScoreAction[];
  cricketState: CricketState | null;
  
  // Actions
  initMatch: (config: {
    matchId: string;
    mode: GameMode;
    players: { id: string; name: string; legsWon: number }[];
    onAction?: (action: ScoreAction) => void;
  }) => void;
  
  addX01Score: (total: number) => void;
  addCricketHit: (value: number, multiplier: number) => void;
  undo: () => void;
  nextPlayer: () => void;
  onAction?: (action: ScoreAction) => void;
}

export const useScoringStore = create<ScoringState>((set, get) => ({
  matchId: null,
  mode: GameMode.G501,
  players: [],
  activePlayerIndex: 0,
  history: [],
  cricketState: null,

  initMatch: (config) => {
    const isCricket = config.mode === GameMode.CRICKET;
    const initialScore = config.mode === GameMode.G501 ? 501 : 301;

    let initialCricketState: CricketState | null = null;
    if (isCricket) {
      initialCricketState = {
        players: config.players.reduce((acc, p) => ({
          ...acc,
          [p.id]: {
            scores: { 15: 0, 16: 0, 17: 0, 18: 0, 19: 0, 20: 0, 25: 0 },
            points: 0
          }
        }), {})
      };
    }

    set({
      matchId: config.matchId,
      mode: config.mode,
      players: config.players.map(p => ({
        ...p,
        currentScore: initialScore
      })),
      activePlayerIndex: 0,
      history: [],
      cricketState: initialCricketState,
      onAction: config.onAction
    });
  },

  addX01Score: (total) => {
    const { players, activePlayerIndex, history, matchId } = get();
    if (!matchId) return;

    const currentPlayer = players[activePlayerIndex];
    const { newScore, isBust, isWin } = calculateX01(currentPlayer.currentScore, total);

    const action: ScoreAction = {
      id: Math.random().toString(36).substr(2, 9),
      playerId: currentPlayer.id,
      type: 'X01_TURN',
      value: total,
      isBust,
      isWin,
      timestamp: Date.now()
    };

    const newPlayers = [...players];
    newPlayers[activePlayerIndex] = {
      ...currentPlayer,
      currentScore: newScore
    };

    set({
      players: newPlayers,
      history: [...history, action],
      activePlayerIndex: isWin ? activePlayerIndex : (activePlayerIndex + 1) % players.length
    });

    const { onAction } = get();
    if (onAction) onAction(action);
  },

  addCricketHit: (value, multiplier) => {
    const { cricketState, activePlayerIndex, players, history, matchId } = get();
    if (!cricketState || !matchId) return;

    const currentPlayer = players[activePlayerIndex];
    const newState = calculateCricket(cricketState, currentPlayer.id, value, multiplier);

    const action: ScoreAction = {
      id: Math.random().toString(36).substr(2, 9),
      playerId: currentPlayer.id,
      type: 'CRICKET_HIT',
      value,
      multiplier,
      timestamp: Date.now()
    };

    set({
      cricketState: newState,
      history: [...history, action]
    });

    const { onAction } = get();
    if (onAction) onAction(action);
  },

  undo: () => {
    const { history, matchId } = get();
    if (!matchId || history.length === 0) return;

    // TODO: Implement robust undo by replaying history or storing snapshots
    // For now, let's keep it simple: we need to re-initialize and replay
    const lastAction = history[history.length - 1];
    const newHistory = history.slice(0, -1);
    
    // Simplest undo for X01: reverse the score
    if (lastAction.type === 'X01_TURN' && !lastAction.isBust) {
      set(state => {
        const playerIdx = state.players.findIndex(p => p.id === lastAction.playerId);
        const newPlayers = [...state.players];
        newPlayers[playerIdx].currentScore += lastAction.value;
        return {
          players: newPlayers,
          history: newHistory,
          activePlayerIndex: playerIdx // Go back to the player who made the mistake
        };
      });
    } else {
      // For more complex undo (Cricket), we'll need to replay
      set({ history: newHistory });
    }
  },

  nextPlayer: () => {
    set(state => ({
      activePlayerIndex: (state.activePlayerIndex + 1) % state.players.length
    }));
  }
}));
