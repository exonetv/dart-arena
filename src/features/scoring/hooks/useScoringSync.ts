import { useEffect } from 'react';
import { getSocket } from '@/lib/socket';
import { useScoringStore } from '../store/useScoringStore';

export function useScoringSync(matchId: string | null) {
  const store = useScoringStore();

  useEffect(() => {
    if (!matchId) return;

    const socket = getSocket();

    // Join match room
    socket.emit('join_match', matchId);

    // Listen for score updates from others
    socket.on('score_updated', (data: any) => {
      if (data.matchId === matchId) {
        // Sync local store with incoming data
        // For simplicity, we replace the state except for the mode/matchId
        useScoringStore.setState({
          players: data.players,
          history: data.history,
          activePlayerIndex: data.activePlayerIndex,
          cricketState: data.cricketState
        });
      }
    });

    return () => {
      socket.off('score_updated');
      socket.emit('leave_match', matchId);
    };
  }, [matchId]);

  // Sync outgoing changes
  // We use a separate useEffect to watch the store and emit
  useEffect(() => {
    if (!matchId || !store.matchId) return;

    const socket = getSocket();
    
    // Broadcast state to others
    socket.emit('update_score', {
      matchId,
      players: store.players,
      history: store.history,
      activePlayerIndex: store.activePlayerIndex,
      cricketState: store.cricketState
    });
  }, [store.history, store.activePlayerIndex, matchId]);
}
