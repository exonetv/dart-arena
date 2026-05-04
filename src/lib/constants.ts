export const APP_NAME = 'DartArena';
export const APP_DESCRIPTION = 'Plateforme de gestion de tournois de fléchettes multi-organisateurs';

export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  organizations: '/dashboard/organizations',
  newOrganization: '/dashboard/organizations/new',
  organization: (orgId: string) => `/dashboard/organizations/${orgId}`,
  tournaments: (orgId: string) => `/dashboard/organizations/${orgId}/tournaments`,
  newTournament: (orgId: string) => `/dashboard/organizations/${orgId}/tournaments/new`,
  tournament: (orgId: string, tournamentId: string) =>
    `/dashboard/organizations/${orgId}/tournaments/${tournamentId}`,
  players: (orgId: string) => `/dashboard/organizations/${orgId}/players`,
  newPlayer: (orgId: string) => `/dashboard/organizations/${orgId}/players/new`,
  members: (orgId: string) => `/dashboard/organizations/${orgId}/members`,
  settings: '/dashboard/settings',
} as const;
