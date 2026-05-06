'use client';

import type { AlertItem } from '@/types';
import styles from './AlertPanel.module.css';

interface AlertPanelProps {
  alerts: AlertItem[];
}

export default function AlertPanel({ alerts }: AlertPanelProps) {
  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div className={styles.blink} />
        NOTIFIKASI KRITIS
      </div>
      <div className={styles.list}>
        {alerts.length === 0 ? (
          <div className={styles.empty}>Semua parameter normal ✓</div>
        ) : (
          alerts.map((a, i) => (
            <div key={i} className={styles.item}>
              <div className={styles.icon}>⚠️</div>
              <div className={styles.text}>
                <div className={styles.title}>{a.msg}</div>
                <div className={styles.time}>{a.time} — Nilai: {a.val}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
