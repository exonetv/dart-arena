'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { archiveTournament, deleteTournament, startTournament } from '../actions';
import { TournamentStatus } from '@/types/models';
import { BulkAddPlayersModal } from './BulkAddPlayersModal';

interface Player {
  id: string;
  firstName: string;
  lastName: string;
  nickname: string | null;
}

interface TournamentActionsProps {
  tournamentId: string;
  status: TournamentStatus;
  orgId: string;
  orgPlayers: Player[];
  alreadyInIds: string[];
}

export function TournamentActions({ tournamentId, status, orgId, orgPlayers, alreadyInIds }: TournamentActionsProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const handleDelete = async () => {
    if (!confirm('Voulez-vous vraiment supprimer ce tournoi ? Cette action est irréversible.')) return;
    
    setIsDeleting(true);
    const res = await deleteTournament(tournamentId);
    if (res && 'error' in res) {
      alert(res.error);
      setIsDeleting(false);
    }
  };

  const handleStart = async () => {
    if (!confirm('Démarrer le tournoi ? Les inscriptions seront closes et les matchs générés.')) return;
    
    setIsStarting(true);
    const res = await startTournament(tournamentId);
    if (res && 'error' in res) {
      alert(res.error);
      setIsStarting(false);
    }
  };

  const handleArchive = async () => {
    if (!confirm("Voulez-vous archiver ce tournoi ? Il n'apparaîtra plus dans la liste principale.")) return;
    
    setIsArchiving(true);
    const res = await archiveTournament(tournamentId);
    if (res && 'error' in res) {
      alert(res.error);
      setIsArchiving(false);
    }
  };

  return (
    <>
      <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
        {(status === 'REGISTRATION' || status === 'DRAFT') && (
          <>
            <Button variant="secondary" onClick={() => setShowImportModal(true)}>
              Importer des joueurs
            </Button>
            <Button variant="primary" onClick={handleStart} loading={isStarting}>
              Démarrer le tournoi
            </Button>
          </>
        )}
        
        {status === 'COMPLETED' || status === 'CANCELLED' ? (
          <Button variant="secondary" onClick={handleArchive} loading={isArchiving}>
            Archiver
          </Button>
        ) : null}
        
        <Button variant="danger" onClick={handleDelete} loading={isDeleting}>
          Supprimer
        </Button>
      </div>

      <BulkAddPlayersModal 
        isOpen={showImportModal} 
        onClose={() => setShowImportModal(false)}
        tournamentId={tournamentId}
        orgPlayers={orgPlayers}
        alreadyInIds={alreadyInIds}
      />
    </>
  );
}
