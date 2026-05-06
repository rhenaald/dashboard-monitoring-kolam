'use client';

import { useEffect, useState } from 'react';
import styles from './TickerTape.module.css';
import type { SensorState } from '@/types';

interface TickerTapeProps {
  sensor: SensorState;
}

export default function TickerTape({ sensor }: TickerTapeProps) {
  // Start as empty string so SSR and client initial render match,
  // then update to real time only after hydration is complete.
  const [now, setNow] = useState('');

  useEffect(() => {
    // Set immediately on mount
    setNow(new Date().toLocaleTimeString('id-ID'));

    // Keep ticking every second
    const id = setInterval(() => {
      setNow(new Date().toLocaleTimeString('id-ID'));
    }, 1000);

    return () => clearInterval(id);
  }, []);

  const items = [
    { icon: '🌡', label: 'SUHU AIR',  value: `${sensor.temp.toFixed(1)}°C`     },
    { icon: '⚗️', label: 'pH',        value: sensor.ph.toFixed(2)               },
    { icon: '💧', label: 'TDS',       value: `${Math.round(sensor.tds)} ppm`    },
    { icon: '🌊', label: 'TURBIDITY', value: `${Math.round(sensor.turb)} NTU`   },
    { icon: '💨', label: 'AERATOR',   value: sensor.aerator.toUpperCase()        },
    { icon: '🕐', label: 'UPDATE',    value: now || '—'                          },
  ];

  // Duplicate for seamless infinite scroll
  const allItems = [...items, ...items];

  return (
    <div className={styles.wrap}>
      <div className={styles.ticker}>
        {allItems.map((item, i) => (
          <div key={i} className={styles.item}>
            <span>{item.icon}</span>
            <span>{item.label}: {item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
