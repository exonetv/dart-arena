import { cn } from '@/lib/utils';
import styles from './Badge.module.css';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'primary';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  pulsing?: boolean;
  className?: string;
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  pulsing = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        styles.badge,
        styles[variant],
        size !== 'md' && styles[size],
        pulsing && styles.pulsing,
        className
      )}
    >
      {dot && <span className={styles.dot} />}
      {children}
    </span>
  );
}

/**
 * Map tournament status to badge variant
 */
export function getTournamentStatusBadge(status: string) {
  const map: Record<string, { variant: BadgeVariant; pulsing?: boolean }> = {
    DRAFT: { variant: 'default' },
    REGISTRATION: { variant: 'info' },
    IN_PROGRESS: { variant: 'warning', pulsing: true },
    COMPLETED: { variant: 'success' },
    CANCELLED: { variant: 'danger' },
  };
  return map[status] ?? { variant: 'default' };
}

/**
 * Map org role to badge variant
 */
export function getRoleBadge(role: string) {
  const map: Record<string, BadgeVariant> = {
    OWNER: 'primary',
    ADMIN: 'warning',
    SCORER: 'info',
    VIEWER: 'default',
  };
  return map[role] ?? 'default';
}
