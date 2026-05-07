import { Metadata } from 'next';

export const metadata: Metadata = { title: 'Paramètres' };

export default function SettingsPage() {
  return (
    <div>
      <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--font-bold)', marginBottom: 'var(--space-2)' }}>
        Paramètres
      </h1>
      <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-8)' }}>
        Gérez vos préférences de compte
      </p>
      <div style={{
        padding: 'var(--space-12)',
        textAlign: 'center',
        color: 'var(--color-text-tertiary)',
        background: 'var(--color-surface)',
        border: '1px solid var(--color-surface-border)',
        borderRadius: 'var(--radius-xl)',
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-4)' }}>🔧</div>
        <p>Les paramètres seront disponibles dans une prochaine version.</p>
      </div>
    </div>
  );
}
