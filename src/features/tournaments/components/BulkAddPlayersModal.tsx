'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { bulkAddPlayersToTournament } from '../actions';

interface Player {
  id: string;
  firstName: string;
  lastName: string;
  nickname: string | null;
}

interface BulkAddPlayersModalProps {
  tournamentId: string;
  orgPlayers: Player[];
  alreadyInIds: string[];
  isOpen: boolean;
  onClose: () => void;
}

export function BulkAddPlayersModal({ tournamentId, orgPlayers, alreadyInIds, isOpen, onClose }: BulkAddPlayersModalProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // Filter out players already in the tournament
  const availablePlayers = orgPlayers.filter(p => !alreadyInIds.includes(p.id));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
    );
  };

  const handleAdd = async () => {
    if (selectedIds.length === 0) return;
    setLoading(true);
    const res = await bulkAddPlayersToTournament(tournamentId, selectedIds);
    setLoading(false);
    
    if (res?.error) {
      alert(res.error);
    } else {
      setSelectedIds([]);
      onClose();
      router.refresh();
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        backgroundColor: 'var(--color-background)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-6)',
        width: '100%',
        maxWidth: '500px',
        maxHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: 'var(--shadow-xl)',
        border: '1px solid var(--color-border)'
      }}>
        <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--font-bold)', marginBottom: 'var(--space-4)' }}>
          Importer des joueurs
        </h2>
        
        {availablePlayers.length === 0 ? (
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
            Tous les joueurs de l'organisation sont déjà inscrits.
          </p>
        ) : (
          <div style={{ 
            overflowY: 'auto', 
            flex: 1, 
            marginBottom: 'var(--space-4)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)'
          }}>
            {availablePlayers.map(p => (
              <label 
                key={p.id} 
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: 'var(--space-3)',
                  borderBottom: '1px solid var(--color-border)',
                  cursor: 'pointer'
                }}
              >
                <input 
                  type="checkbox" 
                  checked={selectedIds.includes(p.id)}
                  onChange={() => toggleSelect(p.id)}
                  style={{ marginRight: 'var(--space-3)', width: '1.25rem', height: '1.25rem' }}
                />
                <div>
                  <div style={{ fontWeight: 'var(--font-medium)' }}>{p.firstName} {p.lastName}</div>
                  {p.nickname && <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-tertiary)' }}>"{p.nickname}"</div>}
                </div>
              </label>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'auto' }}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>Annuler</Button>
          <Button variant="primary" onClick={handleAdd} loading={loading} disabled={selectedIds.length === 0}>
            Ajouter ({selectedIds.length})
          </Button>
        </div>
      </div>
    </div>
  );
}
