import { adminDb } from '@/lib/firebase-admin';
import { getOrganizationLeaderboard } from '@/features/statistics/queries';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';

interface Props {
  params: Promise<{
    orgId: string;
  }>;
}

export default async function LeaderboardPage({ params }: Props) {
  const { orgId } = await params;
  const orgDoc = await adminDb.collection('organizations').doc(orgId).get();
  
  if (!orgDoc.exists) return null;
  const organization = { id: orgDoc.id, ...orgDoc.data() } as any;

  const leaderboard = await getOrganizationLeaderboard(orgId);


  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Classement - {organization.name}</h1>
          <p className="text-white/60">Les meilleurs joueurs de votre organisation</p>
        </div>
      </div>

      <Card>
        <CardBody className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 border-b border-white/10 text-white/40 uppercase text-xs tracking-wider">
                  <th className="px-6 py-4 font-medium">Rang</th>
                  <th className="px-6 py-4 font-medium">Joueur</th>
                  <th className="px-6 py-4 font-medium">Matchs Gagnés</th>
                  <th className="px-6 py-4 font-medium">Legs Gagnés</th>
                  <th className="px-6 py-4 font-medium">Moyenne X01</th>
                  <th className="px-6 py-4 font-medium">MPR Cricket</th>
                  <th className="px-6 py-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {leaderboard.map((player, index) => (
                  <tr key={player.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/5 font-bold text-sm">
                        {index + 1}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold">
                          {player.name[0]}
                        </div>
                        <div>
                          <p className="font-semibold">{player.name}</p>
                          {player.nickname && <p className="text-xs opacity-50 italic">"{player.nickname}"</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono text-lg">{player.matchesWon}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono">{player.legsWon}</span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={player.average > 60 ? 'primary' : 'default'}>
                        {player.average.toFixed(1)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={player.mpr > 2.5 ? 'success' : 'default'}>
                        {player.mpr.toFixed(2)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        href={`/organizations/${orgId}/players/${player.id}`}
                        className="text-blue-400 hover:text-blue-300 transition-colors text-sm font-medium"
                      >
                        Profil ➔
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
