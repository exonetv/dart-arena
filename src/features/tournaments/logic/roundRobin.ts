import { MatchStatus } from '@prisma/client';
import { BracketMatch } from './singleElimination';

export function generateRoundRobin(playerIds: string[]): BracketMatch[] {
  const matches: BracketMatch[] = [];
  const numPlayers = playerIds.length;
  if (numPlayers < 2) return [];

  const players = [...playerIds];
  if (players.length % 2 !== 0) {
    players.push('BYE'); // Dummy player for bye
  }

  const n = players.length;
  const numRounds = n - 1;
  const matchesPerRound = n / 2;
  let matchNumber = 1;

  for (let round = 0; round < numRounds; round++) {
    for (let match = 0; match < matchesPerRound; match++) {
      const p1 = players[match];
      const p2 = players[n - 1 - match];

      if (p1 !== 'BYE' && p2 !== 'BYE') {
        matches.push({
          roundNumber: round + 1,
          matchNumber: matchNumber++,
          player1Id: p1,
          player2Id: p2,
          status: MatchStatus.PENDING
        });
      }
    }

    // Rotate players for next round (keep first player fixed)
    players.splice(1, 0, players.pop()!);
  }

  return matches;
}
