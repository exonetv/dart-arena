import { Metadata } from 'next';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { adminDb } from '@/lib/firebase-admin';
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

  let memberships: any[] = [];
  let errorMsg = null;

  try {
    // Récupérer les adhésions aux organisations
    const membershipsSnapshot = await adminDb.collection('organization_members')
      .where('userId', '==', session.user.id)
      .get();

    memberships = await Promise.all(membershipsSnapshot.docs.map(async (mDoc) => {
      const membership = mDoc.data();
      const orgDoc = await adminDb.collection('organizations').doc(membership.organizationId).get();
      
      if (!orgDoc.exists) return null;

      const orgData = orgDoc.data()!;
      
      // Récupérer les tournois actifs pour cette organisation
      const tournamentsSnapshot = await adminDb.collection('tournaments')
        .where('organizationId', '==', orgDoc.id)
        .where('status', 'in', ['REGISTRATION', 'IN_PROGRESS'])
        .orderBy('startDate', 'asc')
        .limit(5)
        .get();

      const tournaments = await Promise.all(tournamentsSnapshot.docs.map(async (tDoc) => {
        const tData = tDoc.data();
        const playersCount = await adminDb.collection('tournament_players')
          .where('tournamentId', '==', tDoc.id)
          .count()
          .get();
        
        return {
          id: tDoc.id,
          ...tData,
          orgName: orgData.name,
          orgId: orgDoc.id,
          _count: { players: playersCount.data().count }
        };
      }));

      return {
        organizationId: orgDoc.id,
        organizationName: orgData.name,
        tournaments
      };
    }));
  } catch (err: any) {
    console.error("Dashboard data fetching error:", err);
    errorMsg = err.message || "Une erreur est survenue lors du chargement des données.";
  }

  const validMemberships = memberships.filter(Boolean);
  const activeTournaments = validMemberships.flatMap(m => m!.tournaments);

  if (errorMsg) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--color-danger)', marginBottom: 'var(--space-4)' }}>Erreur de chargement</h1>
        <p>{errorMsg}</p>
        <p style={{ marginTop: 'var(--space-4)' }}>Veuillez réessayer plus tard ou vérifier la configuration de la base de données.</p>
      </div>
    );
  }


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
                {validMemberships.length}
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
          {activeTournaments.map((t: any) => {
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
