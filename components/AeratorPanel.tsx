'use client';

import { useState } from 'react';
import { MQTT_CONFIG } from '@/lib/constants';
import styles from './AeratorPanel.module.css';

interface AeratorPanelProps {
  aeratorState: string;
  onControl: (cmd: 'ON' | 'OFF') => void;
}

export default function AeratorPanel({ aeratorState, onControl }: AeratorPanelProps) {
  const [lastCmd, setLastCmd] = useState<string>('—');
  const [lastTime, setLastTime] = useState<string>('');

  const handle = (cmd: 'ON' | 'OFF') => {
    onControl(cmd);
    setLastCmd(cmd);
    setLastTime(new Date().toLocaleTimeString('id-ID'));
  };

  return (
    <div className={styles.panel}>
      <div className={styles.title}>💨 KONTROL AERATOR</div>
      <div className={`${styles.state} ${styles[aeratorState.toLowerCase()] ?? ''}`}>
        {aeratorState.toUpperCase()}
      </div>
      <div className={styles.btns}>
        <button className={`${styles.btn} ${styles.btnOn}`} onClick={() => handle('ON')}>
          ▶ NYALAKAN
        </button>
        <button className={`${styles.btn} ${styles.btnOff}`} onClick={() => handle('OFF')}>
          ■ MATIKAN
        </button>
      </div>
      <div className={styles.info}>
        Topik: {MQTT_CONFIG.publishAerator}<br />
        Broker: broker.hivemq.com:1883<br />
        Last cmd: <strong>{lastCmd}</strong>
        {lastTime && ` @ ${lastTime}`}
      </div>
    </div>
  );
}
