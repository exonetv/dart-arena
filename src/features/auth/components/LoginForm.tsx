'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { loginAction } from '@/features/auth/actions';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import styles from './AuthForms.module.css';

export function LoginForm() {
  const [state, action, isPending] = useActionState(loginAction, null);

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logo}>🎯</div>
          <h1 className={styles.title}>Connexion</h1>
          <p className={styles.subtitle}>Accédez à votre espace DartArena</p>
        </div>

        <form action={action} className={styles.form}>
          {state?.error && <div className={styles.errorBox}>{state.error}</div>}

          <Input
            name="email"
            type="email"
            label="Email"
            placeholder="admin@dartarena.com"
            required
            autoComplete="email"
          />

          <Input
            name="password"
            type="password"
            label="Mot de passe"
            placeholder="••••••••"
            required
            autoComplete="current-password"
          />

          <Button type="submit" fullWidth loading={isPending} size="lg">
            Se connecter
          </Button>
        </form>

        <div className={styles.footer}>
          <span>Pas encore de compte ?</span>
          <Link href="/register" className={styles.link}>Créer un compte</Link>
        </div>
      </div>

      <div className={styles.demoHint}>
        <p>🧪 Compte démo : <strong>admin@dartarena.com</strong> / <strong>admin123</strong></p>
      </div>
    </div>
  );
}
