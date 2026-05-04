'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/lib/constants';
import styles from './MobileNav.module.css';

export function MobileNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const orgId = session?.user?.organizationId;

  const items = [
    { label: 'Accueil', href: ROUTES.dashboard, icon: '📊' },
    { label: 'Tournois', href: orgId ? ROUTES.tournaments(orgId) : ROUTES.dashboard, icon: '🏆' },
    { label: 'Joueurs', href: orgId ? ROUTES.players(orgId) : ROUTES.dashboard, icon: '🎯' },
    { label: 'Orgas', href: ROUTES.organizations, icon: '🏢' },
    { label: 'Profil', href: ROUTES.settings, icon: '👤' },
  ];

  return (
    <nav className={styles.mobileNav}>
      <div className={styles.navList}>
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(styles.navItem, pathname.startsWith(item.href) && pathname !== '/' && styles.active)}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
