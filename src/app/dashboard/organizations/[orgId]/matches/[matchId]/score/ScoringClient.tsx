'use client';

import { useEffect } from 'react';
import { useScoringStore } from '@/features/scoring/store/useScoringStore';
import { GameMode } from '@prisma/client';
import { useScoringSync } from '@/features/scoring/hooks/useScoringSync';
import { ScoringHeader } from '@/features/scoring/components/ScoringHeader';
import { X01ScorePad } from '@/features/scoring/components/X01ScorePad';
import { CricketScoreGrid } from '@/features/scoring/components/CricketScoreGrid';
import { Button } from '@/components/ui/Button';
import { saveScoreAction } from '@/features/scoring/actions';

interface Props {
  initialData: {
    id: string;
    mode: GameMode;
    currentLegId?: string;
    players: {
      id: string;
      name: string;
      legsWon: number;
    }[];
  };
}

export function ScoringClient({ initialData }: Props) {
  const initMatch = useScoringStore(state => state.initMatch);
  const undo = useScoringStore(state => state.undo);
  const mode = useScoringStore(state => state.mode);
  
  useScoringSync(initialData.id);

  useEffect(() => {
    initMatch({
      matchId: initialData.id,
      mode: initialData.mode,
      players: initialData.players,
      onAction: async (action) => {
        if (!initialData.currentLegId) return;
        
        await saveScoreAction({
          legId: initialData.currentLegId,
          playerId: action.playerId,
          type: initialData.mode,
          value: action.value,
          metadata: JSON.stringify({
            multiplier: action.multiplier,
            isBust: action.isBust,
            isWin: action.isWin,
            type: action.type
          })
        });
      }
    });
  }, [initialData, initMatch]);

  return (
    <div className="flex flex-col gap-6">
      <ScoringHeader />
      
      <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/10">
        {mode === GameMode.CRICKET ? (
          <CricketScoreGrid />
        ) : (
          <X01ScorePad />
        )}
      </div>

      <div className="flex justify-between items-center px-4">
        <Button variant="ghost" onClick={undo} className="opacity-70 hover:opacity-100">
          ↩ Annuler (Undo)
        </Button>
        
        <div className="text-sm opacity-50 font-mono">
          MATCH ID: {initialData.id.slice(0, 8)}
        </div>
      </div>
    </div>
  );
}
