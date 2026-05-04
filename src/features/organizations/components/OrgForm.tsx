'use client';

import { useActionState } from 'react';
import { createOrganization } from '@/features/organizations/actions';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Card, CardBody, CardFooter, CardHeader } from '@/components/ui/Card';
import styles from './Organizations.module.css';

export function OrgForm() {
  const [state, action, isPending] = useActionState(createOrganization, null);

  return (
    <Card className={styles.formCard}>
      <CardHeader title="Nouvelle Organisation" subtitle="Créez votre espace pour gérer vos tournois" />
      <form action={action}>
        <CardBody>
          <div className={styles.formFields}>
            {state?.error && (
              <div style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-lg)', fontSize: 'var(--text-sm)' }}>
                {state.error}
              </div>
            )}
            <Input name="name" label="Nom de l'organisation" placeholder="Ex: Fléchettes Club Paris" required />
            <Textarea name="description" label="Description" placeholder="Décrivez votre organisation en quelques mots..." />
          </div>
        </CardBody>
        <CardFooter>
          <Button type="submit" loading={isPending}>Créer l&apos;organisation</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
