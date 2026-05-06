'use client';

import type { HistoryRow, SensorKey } from '@/types';
import { getRangeStatus } from '@/lib/constants';
import styles from './HistoryTable.module.css';

interface HistoryTableProps {
  history: HistoryRow[];
}

function isAllOk(row: HistoryRow) {
  return (['temp', 'ph', 'tds', 'turb'] as SensorKey[]).every(k =>
    getRangeStatus(k, row[k] as number).ok
  );
}

export default function HistoryTable({ history }: HistoryTableProps) {
  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        RIWAYAT DATA
        <span className={styles.count}>{history.length} rekaman</span>
      </div>
      <div className={styles.tableWrap}>
        <table>
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Suhu</th>
              <th>pH</th>
              <th>TDS</th>
              <th>Turb</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan={6} className={styles.empty}>
                  Menunggu data MQTT...
                </td>
              </tr>
            ) : (
              history.map((row, i) => {
                const ok = isAllOk(row);
                return (
                  <tr key={i}>
                    <td>{row.time}</td>
                    <td>{row.temp.toFixed(1)}</td>
                    <td>{row.ph.toFixed(2)}</td>
                    <td>{Math.round(row.tds)}</td>
                    <td>{Math.round(row.turb)}</td>
                    <td>
                      <span
                        className={styles.badge}
                        style={{
                          color: ok ? '#009955' : 'var(--red)',
                          borderColor: ok ? '#009955' : 'var(--red)',
                        }}
                      >
                        {ok ? 'OK' : 'WARN'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
