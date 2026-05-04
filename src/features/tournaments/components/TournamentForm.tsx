'use client';

import { useActionState } from 'react';
import { createTournament } from '@/features/tournaments/actions';
import { Button } from '@/components/ui/Button';
import { Input, Textarea, Select } from '@/components/ui/Input';
import { Card, CardBody, CardFooter, CardHeader } from '@/components/ui/Card';
import styles from './Tournaments.module.css';

export function TournamentForm({ orgId }: { orgId: string }) {
  const createWithOrg = createTournament.bind(null, orgId);
  const [state, action, isPending] = useActionState(createWithOrg, null);

  return (
    <Card style={{ maxWidth: '640px' }}>
      <CardHeader title="Nouveau Tournoi" subtitle="Configurez votre tournoi de fléchettes" />
      <form action={action}>
        <CardBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            {state?.error && (
              <div style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-lg)', fontSize: 'var(--text-sm)' }}>
                {state.error}
              </div>
            )}
            <Input name="name" label="Nom du tournoi" placeholder="Ex: Open de Paris 2026" required />
            <Textarea name="description" label="Description" placeholder="Décrivez le tournoi..." />
            <div className={styles.formGrid}>
              <Select name="type" label="Format" required>
                <option value="SINGLE_ELIMINATION">Simple élimination</option>
                <option value="DOUBLE_ELIMINATION">Double élimination</option>
                <option value="ROUND_ROBIN">Poules (Round Robin)</option>
                <option value="SWISS">Système suisse</option>
              </Select>
              <Select name="gameMode" label="Mode de jeu" required>
                <option value="G501">501</option>
                <option value="G301">301</option>
                <option value="CRICKET">Cricket</option>
              </Select>
              <Input name="maxPlayers" label="Max joueurs" type="number" defaultValue="16" min="2" max="128" required />
              <Input name="bestOfLegs" label="Best of (legs)" type="number" defaultValue="3" min="1" max="15" required />
            </div>
            <Input name="startDate" label="Date de début" type="datetime-local" />
          </div>
        </CardBody>
        <CardFooter>
          <Button type="submit" loading={isPending}>Créer le tournoi</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
