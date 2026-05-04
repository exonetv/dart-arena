'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { cn, getInitials, orgRoleLabels } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const orgId = session?.user?.organizationId;

  const mainNav = [
    { label: 'Dashboard', href: ROUTES.dashboard, icon: '📊' },
    { label: 'Organisations', href: ROUTES.organizations, icon: '🏢' },
    { label: 'Paramètres', href: ROUTES.settings, icon: '⚙️' },
  ];

  const orgNav = orgId ? [
    { label: 'Tournois', href: ROUTES.tournaments(orgId), icon: '🏆' },
    { label: 'Joueurs', href: ROUTES.players(orgId), icon: '🎯' },
    { label: 'Membres', href: ROUTES.members(orgId), icon: '👥' },
  ] : [];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>🎯</div>
        <span className={styles.logoText}>DartArena</span>
      </div>

      <nav className={styles.nav}>
        <span className={styles.sectionLabel}>Menu</span>
        {mainNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(styles.navItem, pathname === item.href && styles.active)}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {item.label}
          </Link>
        ))}

        {orgNav.length > 0 && (
          <>
            <span className={styles.sectionLabel}>{session?.user?.organizationName ?? 'Organisation'}</span>
            {orgNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(styles.navItem, pathname.startsWith(item.href) && styles.active)}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </>
        )}
      </nav>

      <div className={styles.userSection}>
        <div className={styles.userCard} onClick={() => signOut({ callbackUrl: '/login' })}>
          <div className={styles.avatar}>
            {session?.user?.name ? getInitials(session.user.name) : '?'}
          </div>
          <div>
            <div className={styles.userName}>{session?.user?.name ?? 'Utilisateur'}</div>
            <div className={styles.userRole}>
              {session?.user?.role ? orgRoleLabels[session.user.role] : 'Déconnexion'}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
