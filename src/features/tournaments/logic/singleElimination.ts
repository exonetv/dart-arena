import { MatchStatus } from '@/types/models';

export interface BracketMatch {
  roundNumber: number;
  matchNumber: number;
  player1Id?: string;
  player2Id?: string;
  status: MatchStatus;
  nextMatchNumber?: number; // the match they advance to
}

type TreeNode =
  | { type: 'player'; id: string }
  | { type: 'bye' }
  | { type: 'match'; matchNumber: number; matchRef: BracketMatch };

function getSeeds(size: number): number[] {
  if (size < 2) return [1];
  let seeds = [1, 2];
  while (seeds.length < size) {
    const nextLength = seeds.length * 2;
    const nextSeeds: number[] = [];
    for (const seed of seeds) {
      nextSeeds.push(seed);
      nextSeeds.push(nextLength + 1 - seed);
    }
    seeds = nextSeeds;
  }
  return seeds;
}

export function generateSingleElimination(playerIds: string[]): BracketMatch[] {
  const numPlayers = playerIds.length;
  if (numPlayers < 2) return [];

  const powerOf2 = Math.pow(2, Math.ceil(Math.log2(numPlayers)));
  const seeds = getSeeds(powerOf2);

  let currentNodes: TreeNode[] = seeds.map(seed => {
    if (seed <= numPlayers) {
      return { type: 'player', id: playerIds[seed - 1] };
    } else {
      return { type: 'bye' };
    }
  });

  const matches: BracketMatch[] = [];
  let matchCounter = 1;
  let currentRoundNumber = 1;

  while (currentNodes.length > 1) {
    const nextNodes: TreeNode[] = [];

    for (let i = 0; i < currentNodes.length; i += 2) {
      const left = currentNodes[i];
      const right = currentNodes[i + 1];

      if (left.type === 'bye' && right.type === 'bye') {
        nextNodes.push({ type: 'bye' });
      } else if (left.type === 'bye') {
        nextNodes.push(right);
      } else if (right.type === 'bye') {
        nextNodes.push(left);
      } else {
        // Both slots have players or are winners of previous matches
        const newMatch: BracketMatch = {
          roundNumber: currentRoundNumber,
          matchNumber: matchCounter++,
          status: MatchStatus.PENDING
        };

        if (left.type === 'player') {
          newMatch.player1Id = left.id;
        } else if (left.type === 'match') {
          left.matchRef.nextMatchNumber = newMatch.matchNumber;
        }

        if (right.type === 'player') {
          newMatch.player2Id = right.id;
        } else if (right.type === 'match') {
          right.matchRef.nextMatchNumber = newMatch.matchNumber;
        }

        matches.push(newMatch);
        nextNodes.push({ type: 'match', matchNumber: newMatch.matchNumber, matchRef: newMatch });
      }
    }

    currentNodes = nextNodes;
    currentRoundNumber++;
  }

  return matches;
}

