import { PrismaClient, OrgRole, TournamentStatus, GameMode, TournamentType } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.matchPlayer.deleteMany();
  await prisma.match.deleteMany();
  await prisma.tournamentPlayer.deleteMany();
  await prisma.tournament.deleteMany();
  await prisma.player.deleteMany();
  await prisma.organizationMember.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  const hashedPassword = await hash('admin123', 12);
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@dartarena.com',
      name: 'Admin DartArena',
      hashedPassword,
    },
  });
  console.log('✅ Admin user created:', adminUser.email);

  // Create a second user (scorer)
  const scorerUser = await prisma.user.create({
    data: {
      email: 'scorer@dartarena.com',
      name: 'Marc Scorer',
      hashedPassword: await hash('scorer123', 12),
    },
  });
  console.log('✅ Scorer user created:', scorerUser.email);

  // Create organization
  const org = await prisma.organization.create({
    data: {
      name: 'Fléchettes Club Paris',
      slug: 'flechettes-club-paris',
      description: 'Le premier club de fléchettes de Paris. Tournois hebdomadaires et soirées amicales.',
    },
  });
  console.log('✅ Organization created:', org.name);

  // Add members
  await prisma.organizationMember.createMany({
    data: [
      { userId: adminUser.id, organizationId: org.id, role: OrgRole.OWNER },
      { userId: scorerUser.id, organizationId: org.id, role: OrgRole.SCORER },
    ],
  });
  console.log('✅ Members added');

  // Create players
  const playerNames = [
    { firstName: 'Luke', lastName: 'Humphries', nickname: 'Cool Hand Luke' },
    { firstName: 'Luke', lastName: 'Littler', nickname: 'The Nuke' },
    { firstName: 'Michael', lastName: 'van Gerwen', nickname: 'Mighty Mike' },
    { firstName: 'Gerwyn', lastName: 'Price', nickname: 'The Iceman' },
    { firstName: 'Rob', lastName: 'Cross', nickname: 'Voltage' },
    { firstName: 'Peter', lastName: 'Wright', nickname: 'Snakebite' },
    { firstName: 'Gary', lastName: 'Anderson', nickname: 'The Flying Scotsman' },
    { firstName: 'Michael', lastName: 'Smith', nickname: 'Bully Boy' },
  ];

  const players = await Promise.all(
    playerNames.map((p) =>
      prisma.player.create({
        data: { ...p, organizationId: org.id },
      })
    )
  );
  console.log(`✅ ${players.length} players created`);

  // Create tournament
  const tournament = await prisma.tournament.create({
    data: {
      name: 'Open de Paris 2026',
      description: 'Premier tournoi officiel de la saison. Format simple élimination, 501 double out.',
      type: TournamentType.SINGLE_ELIMINATION,
      status: TournamentStatus.REGISTRATION,
      gameMode: GameMode.G501,
      maxPlayers: 16,
      bestOfLegs: 5,
      startDate: new Date('2026-06-15T14:00:00'),
      organizationId: org.id,
    },
  });
  console.log('✅ Tournament created:', tournament.name);

  // Register players
  await prisma.tournamentPlayer.createMany({
    data: players.map((p, i) => ({
      tournamentId: tournament.id,
      playerId: p.id,
      seed: i + 1,
    })),
  });
  console.log('✅ Players registered to tournament');

  // Create a second tournament in draft
  await prisma.tournament.create({
    data: {
      name: 'Ligue d\'Automne 2026',
      description: 'Ligue en round-robin sur 8 semaines.',
      type: TournamentType.ROUND_ROBIN,
      status: TournamentStatus.DRAFT,
      gameMode: GameMode.G501,
      maxPlayers: 12,
      bestOfLegs: 3,
      startDate: new Date('2026-09-01T19:00:00'),
      organizationId: org.id,
    },
  });
  console.log('✅ Second tournament created');

  console.log('\n🎯 Seed completed successfully!');
  console.log('   Login: admin@dartarena.com / admin123');
  console.log('   Login: scorer@dartarena.com / scorer123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
