import { Metadata } from 'next';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge, getTournamentStatusBadge } from '@/components/ui/Badge';
import { tournamentStatusLabels, formatDate } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const memberships = await prisma.organizationMember.findMany({
    where: { userId: session.user.id },
    include: {
      organization: {
        include: {
          tournaments: {
            where: { status: { in: ['REGISTRATION', 'IN_PROGRESS'] } },
            take: 5,
            orderBy: { startDate: 'asc' },
            include: { _count: { select: { players: true } } },
          },
          _count: { select: { players: true, tournaments: true } },
        },
      },
    },
  });

  const activeTournaments = memberships.flatMap((m) =>
    m.organization.tournaments.map((t) => ({ ...t, orgName: m.organization.name, orgId: m.organization.id }))
  );

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--font-bold)' }}>
          Bonjour, {session.user.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
          Voici un aperçu de votre activité
        </p>
      </div>

      {/* Stats */}
      <div className="stagger-children" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
        <Card>
          <CardBody>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-1)' }}>🏢</div>
              <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--font-extrabold)', background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {memberships.length}
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-tertiary)' }}>Organisations</div>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-1)' }}>🏆</div>
              <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 'var(--font-extrabold)', background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                {activeTournaments.length}
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-tertiary)' }}>Tournois actifs</div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Active Tournaments */}
      <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 'var(--font-semibold)', marginBottom: 'var(--space-4)' }}>
        Tournois en cours
      </h2>
      {activeTournaments.length === 0 ? (
        <Card>
          <CardBody>
            <p style={{ textAlign: 'center', color: 'var(--color-text-tertiary)', padding: 'var(--space-8)' }}>
              Aucun tournoi actif. <Link href={ROUTES.organizations} style={{ color: 'var(--color-primary)' }}>Voir vos organisations</Link>
            </p>
          </CardBody>
        </Card>
      ) : (
        <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {activeTournaments.map((t) => {
            const sb = getTournamentStatusBadge(t.status);
            return (
              <Link key={t.id} href={`/dashboard/organizations/${t.orgId}/tournaments/${t.id}`}>
                <Card interactive>
                  <CardBody>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                      <div>
                        <div style={{ fontWeight: 'var(--font-semibold)' }}>{t.name}</div>
                        <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
                          {t.orgName} · {t._count.players} joueurs
                          {t.startDate && ` · ${formatDate(t.startDate)}`}
                        </div>
                      </div>
                      <Badge variant={sb.variant} pulsing={sb.pulsing} dot>
                        {tournamentStatusLabels[t.status]}
                      </Badge>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
