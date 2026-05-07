import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { MobileNav } from '@/components/layout/MobileNav';
import styles from './layout.module.css';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect('/login');

  return (
    <div className={styles.dashboardLayout}>
      <Sidebar />
      <Header />
      <main className={styles.main}>
        <div className={styles.content}>
          {children}
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
