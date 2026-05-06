'use client';

import { useState, useEffect } from 'react';
import { MQTT_CONFIG } from '@/lib/constants';
import styles from './Footer.module.css';

export default function Footer() {
  const [time, setTime] = useState('--:--:--');

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('id-ID'));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className={styles.footer}>
      <div>
        KOLAM LELE IoT MONITOR — <span>ESP32 + MQTT</span>
      </div>
      <div>
        Topik: <span>{MQTT_CONFIG.subscribeTopic}</span> | Kontrol:{' '}
        <span>{MQTT_CONFIG.publishAerator}</span>
      </div>
      <div>{time}</div>
    </footer>
  );
}
