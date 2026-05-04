import Link from 'next/link';
import styles from './page.module.css';

export default function HomePage() {
  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logoLink}>
            <span className={styles.logoIcon}>🎯</span>
            <span className={styles.logoText}>DartArena</span>
          </div>
          <nav className={styles.nav}>
            <Link href="/login" className={styles.navLink}>Connexion</Link>
            <Link href="/register" className={styles.ctaButton}>Commencer</Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} />
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>🏆 Plateforme de Tournois</div>
          <h1 className={styles.heroTitle}>
            Gérez vos tournois<br />
            de <span className={styles.gradient}>fléchettes</span><br />
            comme un pro
          </h1>
          <p className={styles.heroSubtitle}>
            Créez des tournois, inscrivez vos joueurs, scorez en live et suivez les résultats en temps réel. Le tout sur une plateforme moderne et intuitive.
          </p>
          <div className={styles.heroActions}>
            <Link href="/register" className={styles.heroPrimary}>
              Créer un compte gratuit
            </Link>
            <Link href="/login" className={styles.heroSecondary}>
              Se connecter →
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className={styles.features}>
        <div className={styles.featuresInner}>
          <h2 className={styles.sectionTitle}>Tout ce qu&apos;il faut pour vos tournois</h2>
          <div className={styles.featureGrid}>
            {[
              { icon: '🏢', title: 'Multi-organisateurs', desc: 'Chaque club gère ses propres tournois, joueurs et membres de manière indépendante.' },
              { icon: '🏆', title: 'Formats variés', desc: 'Simple élimination, double élimination, poules, système suisse. Tous les formats classiques.' },
              { icon: '📱', title: 'Mobile-first', desc: 'Scorez depuis votre smartphone. Interface fluide sur tous les écrans.' },
              { icon: '⚡', title: 'Temps réel', desc: 'Tableaux live, scores actualisés instantanément. Plus besoin de rafraîchir.' },
              { icon: '🎯', title: '501, 301, Cricket', desc: 'Tous les modes de jeu classiques supportés avec scoring dédié.' },
              { icon: '📊', title: 'Statistiques', desc: 'Moyennes, finishes, performances. Suivez la progression de chaque joueur.' },
            ].map((f) => (
              <div key={f.title} className={styles.featureCard}>
                <div className={styles.featureIcon}>{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>© 2026 DartArena. Construit avec passion pour la communauté des fléchettes.</p>
      </footer>
    </div>
  );
}
