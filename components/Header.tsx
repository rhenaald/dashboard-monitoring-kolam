'use client';

import styles from './Header.module.css';

interface HeaderProps {
  connStatus: 'CONNECTING' | 'LIVE' | 'RETRY' | 'OFFLINE' | 'DEMO';
  mqttLabel: string;
}

const statusColors: Record<string, string> = {
  LIVE:       'var(--green)',
  CONNECTING: 'var(--yellow)',
  RETRY:      'var(--orange)',
  OFFLINE:    '#555',
  DEMO:       'var(--yellow)',
};

export default function Header({ connStatus, mqttLabel }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <span className={styles.fish}>🐟</span>
        KOLAM LELE
      </div>
      <div className={styles.right}>
        <span className={styles.mqttLabel}>{mqttLabel}</span>
        <div className={styles.pill} style={{ background: statusColors[connStatus] ?? 'var(--green)' }}>
          <div className={styles.dot} />
          <span>{connStatus}</span>
        </div>
      </div>
    </header>
  );
}
