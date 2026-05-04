'use client';

import { useState } from 'react';
import { Card, CardBody } from '@/components/ui/Card';
import styles from './TournamentTabs.module.css';

interface Props {
  info: React.ReactNode;
  bracket: React.ReactNode;
  matches: React.ReactNode;
  stats: React.ReactNode;
}

export function TournamentTabs({ info, bracket, matches, stats }: Props) {
  const [activeTab, setActiveTab] = useState('info');

  const tabs = [
    { id: 'info', label: 'Général', icon: 'ℹ️' },
    { id: 'bracket', label: 'Tableau', icon: '🏆' },
    { id: 'matches', label: 'Matchs', icon: '⚔️' },
    { id: 'stats', label: 'Statistiques', icon: '📊' },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.tabList}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`${styles.tabBtn} ${activeTab === tab.id ? styles.active : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className={styles.tabIcon}>{tab.icon}</span>
            <span className={styles.tabLabel}>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className={styles.tabContent}>
        {activeTab === 'info' && info}
        {activeTab === 'bracket' && bracket}
        {activeTab === 'matches' && matches}
        {activeTab === 'stats' && stats}
      </div>
    </div>
  );
}
