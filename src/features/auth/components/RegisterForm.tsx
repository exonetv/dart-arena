'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { registerAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import styles from './AuthForms.module.css';

export function RegisterForm() {
  const [state, action, isPending] = useActionState(registerAction, null);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logo}>🎯</div>
          <h1 className={styles.title}>Créer un compte</h1>
          <p className={styles.subtitle}>Rejoignez DartArena et organisez vos tournois</p>
        </div>



        <form action={action} className={styles.form}>
          {state?.error && <div className={styles.errorBox}>{state.error}</div>}

          <Input
            name="name"
            type="text"
            label="Nom complet"
            placeholder="Jean Dupont"
            required
            autoComplete="name"
          />

          <Input
            name="email"
            type="email"
            label="Email"
            placeholder="jean@example.com"
            required
            autoComplete="email"
          />

          <Input
            name="password"
            type="password"
            label="Mot de passe"
            placeholder="Minimum 6 caractères"
            required
            autoComplete="new-password"
          />

          <Button type="submit" fullWidth loading={isPending} size="lg">
            Créer mon compte
          </Button>
        </form>

        <div className={styles.footer}>
          <span>Déjà inscrit ?</span>
          <Link href="/login" className={styles.link}>Se connecter</Link>
        </div>
      </div>
    </div>
  );
}
