import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string; matchId: string }> }
) {
  const { matchId } = await params;

  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      tournament: true,
      matchPlayers: {
        include: {
          player: true
        }
      },
      legs: {
        include: {
          scoreActions: {
            include: {
              player: true
            }
          }
        }
      }
    }
  });

  if (!match) {
    return NextResponse.json({ error: 'Match not found' }, { status: 404 });
  }

  const exportData = {
    matchId: match.id,
    tournament: match.tournament.name,
    mode: match.tournament.gameMode,
    status: match.status,
    winner: match.winnerId,
    players: match.matchPlayers.map(mp => ({
      id: mp.player.id,
      name: `${mp.player.firstName} ${mp.player.lastName}`,
      legsWon: mp.legsWon
    })),
    legs: match.legs.map(leg => ({
      id: leg.id,
      number: leg.legNumber,
      winner: leg.winnerId,
      actions: leg.scoreActions.map(action => ({
        player: `${action.player.firstName} ${action.player.lastName}`,
        value: action.value,
        metadata: action.metadata ? JSON.parse(action.metadata) : null,
        time: action.createdAt
      }))
    }))
  };

  // Check query param for format
  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format');

  if (format === 'csv') {
    let csv = 'Match ID,Tournament,Mode,Status,Winner\n';
    csv += `${match.id},"${match.tournament.name}",${match.tournament.gameMode},${match.status},${match.winnerId || 'N/A'}\n\n`;
    csv += 'Leg,Player,Value,Metadata,Time\n';
    
    match.legs.forEach(leg => {
      leg.scoreActions.forEach(action => {
        csv += `${leg.legNumber},"${action.player.firstName} ${action.player.lastName}",${action.value},"${action.metadata ? action.metadata.replace(/"/g, '""') : ''}",${action.createdAt.toISOString()}\n`;
      });
    });

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="match_${matchId}.csv"`
      }
    });
  }

  return NextResponse.json(exportData);
}
