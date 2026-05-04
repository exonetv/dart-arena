'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { checkInPlayer } from '../actions';

interface CheckInButtonProps {
  tournamentId: string;
  playerId: string;
  initialCheckedIn: boolean;
  disabled?: boolean;
}

export function CheckInButton({ tournamentId, playerId, initialCheckedIn, disabled }: CheckInButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [checkedIn, setCheckedIn] = useState(initialCheckedIn);

  const toggleCheckIn = async () => {
    setLoading(true);
    const newStatus = !checkedIn;
    // Optimistic update
    setCheckedIn(newStatus);
    
    const res = await checkInPlayer(tournamentId, playerId, newStatus);
    if (res?.error) {
      alert(res.error);
      // Revert on error
      setCheckedIn(!newStatus);
    } else {
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <button
      onClick={toggleCheckIn}
      disabled={disabled || loading}
      style={{
        padding: '0.25rem 0.5rem',
        borderRadius: 'var(--radius-md)',
        border: '1px solid',
        borderColor: checkedIn ? 'var(--color-success)' : 'var(--color-border)',
        backgroundColor: checkedIn ? 'var(--color-success)' : 'transparent',
        color: checkedIn ? 'white' : 'var(--color-text-secondary)',
        cursor: (disabled || loading) ? 'not-allowed' : 'pointer',
        opacity: (disabled || loading) ? 0.5 : 1,
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--font-medium)',
        transition: 'all 0.2s',
      }}
    >
      {checkedIn ? '✅ Présent' : 'Absent'}
    </button>
  );
}
