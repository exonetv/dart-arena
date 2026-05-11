export enum OrgRole {
  OWNER = 'OWNER',
  ADMIN = 'ADMIN',
  SCORER = 'SCORER',
  VIEWER = 'VIEWER',
}

export enum GameMode {
  G501 = 'G501',
  G301 = 'G301',
  CRICKET = 'CRICKET',
}

export enum TournamentType {
  SINGLE_ELIMINATION = 'SINGLE_ELIMINATION',
  DOUBLE_ELIMINATION = 'DOUBLE_ELIMINATION',
  ROUND_ROBIN = 'ROUND_ROBIN',
  SWISS = 'SWISS',
}

export enum TournamentStatus {
  DRAFT = 'DRAFT',
  REGISTRATION = 'REGISTRATION',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  ARCHIVED = 'ARCHIVED',
}

export enum MatchStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

export interface User {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  createdAt: Date;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrganizationMember {
  id: string;
  userId: string;
  organizationId: string;
  role: OrgRole;
  joinedAt: Date;
}

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  nickname?: string;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Tournament {
  id: string;
  name: string;
  description: string | null;
  type: TournamentType;
  gameMode: GameMode;
  maxPlayers: number;
  bestOfLegs: number;
  startDate: Date | null;
  status: TournamentStatus;
  organizationId: string;
  createdAt: Date;
  updatedAt: Date;
}

