'use client';

import { useActionState } from 'react';
import { createPlayer } from '@/features/players/actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardBody, CardFooter, CardHeader } from '@/components/ui/Card';

export function PlayerForm({ orgId }: { orgId: string }) {
  const createWithOrg = createPlayer.bind(null, orgId);
  const [state, action, isPending] = useActionState(createWithOrg, null);

  return (
    <Card style={{ maxWidth: '480px' }}>
      <CardHeader title="Nouveau Joueur" subtitle="Enregistrez un joueur dans votre organisation" />
      <form action={action}>
        <CardBody>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            {state?.error && (
              <div style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-lg)', fontSize: 'var(--text-sm)' }}>
                {state.error}
              </div>
            )}
            <Input name="firstName" label="Prénom" placeholder="Luke" required />
            <Input name="lastName" label="Nom" placeholder="Humphries" required />
            <Input name="nickname" label="Surnom" placeholder="Cool Hand Luke" />
          </div>
        </CardBody>
        <CardFooter>
          <Button type="submit" loading={isPending}>Ajouter le joueur</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
