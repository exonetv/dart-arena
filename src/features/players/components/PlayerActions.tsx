'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { deletePlayer } from '../actions';

interface PlayerActionsProps {
  playerId: string;
}

export function PlayerActions({ playerId }: PlayerActionsProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Voulez-vous vraiment supprimer ce joueur ?')) return;
    
    setIsDeleting(true);
    const res = await deletePlayer(playerId);
    if (res?.error) {
      alert(res.error);
      setIsDeleting(false);
    } else {
      router.refresh();
    }
  };

  return (
    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
      {/* <Button variant="ghost" size="sm" onClick={() => {}}>Editer</Button> */}
      <Button variant="danger" size="sm" onClick={handleDelete} loading={isDeleting}>
        Supprimer
      </Button>
    </div>
  );
}
