

/**
 * Merge class names, filtering out falsy values
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

/**
 * Format a date to a localized string
 */
export function formatDate(date: Date | string, locale = 'fr-FR'): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

/**
 * Format a date with time
 */
export function formatDateTime(date: Date | string, locale = 'fr-FR'): string {
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

/**
 * Generate a URL-friendly slug
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

/**
 * Get initials from a name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Tournament status labels in French
 */
export const tournamentStatusLabels: Record<string, string> = {
  DRAFT: 'Brouillon',
  REGISTRATION: 'Inscriptions',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminé',
  CANCELLED: 'Annulé',
};

/**
 * Tournament type labels in French
 */
export const tournamentTypeLabels: Record<string, string> = {
  SINGLE_ELIMINATION: 'Simple élimination',
  DOUBLE_ELIMINATION: 'Double élimination',
  ROUND_ROBIN: 'Poules',
  SWISS: 'Système suisse',
};

/**
 * Game mode labels
 */
export const gameModeLabels: Record<string, string> = {
  G501: '501',
  G301: '301',
  CRICKET: 'Cricket',
};

/**
 * Org role labels in French
 */
export const orgRoleLabels: Record<string, string> = {
  OWNER: 'Propriétaire',
  ADMIN: 'Administrateur',
  SCORER: 'Marqueur',
  VIEWER: 'Spectateur',
};
