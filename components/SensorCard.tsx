'use client';

import { useRef, useEffect } from 'react';
import SparkLine from './SparkLine';
import { getRangeStatus, RANGES, SENSOR_COLORS } from '@/lib/constants';
import type { SensorKey } from '@/types';
import styles from './SensorCard.module.css';

interface SensorCardProps {
  sensorKey: SensorKey;
  name: string;
  unit: string;
  sensor: string;
  value: number;
  sparkData: number[];
  animDelay?: string;
}

export default function SensorCard({
  sensorKey,
  name,
  unit,
  sensor,
  value,
  sparkData,
  animDelay = '0s',
}: SensorCardProps) {
  const status = getRangeStatus(sensorKey, value);
  const color = SENSOR_COLORS[sensorKey];
  const r = RANGES[sensorKey];

  const pct = Math.min(
    100,
    Math.max(0, ((value - r.min * 0.5) / (r.max * 1.3 - r.min * 0.5)) * 100)
  );

  const displayValue =
    sensorKey === 'ph'
      ? value.toFixed(2)
      : Number.isInteger(value)
      ? String(value)
      : value.toFixed(1);

  return (
    <div
      className={styles.card}
      style={{ animationDelay: animDelay }}
    >
      <div className={styles.accent} style={{ background: color }} />
      <div className={styles.body}>
        <div className={styles.name}>{name}</div>
        <div className={styles.value} style={{ color }}>
          {displayValue}
        </div>
        <div className={styles.unit}>
          {unit} — {sensor}
        </div>
        <div className={styles.barTrack}>
          <div
            className={styles.barFill}
            style={{ width: `${pct}%`, background: status.ok ? color : 'var(--red)' }}
          />
        </div>
        <span
          className={styles.statusLabel}
          style={
            status.ok
              ? { background: 'var(--green)', color: '#000', borderColor: '#000' }
              : { background: 'var(--red)', color: '#fff', borderColor: 'var(--red)' }
          }
        >
          {status.label}
        </span>
        <SparkLine data={sparkData} color={color} />
      </div>
    </div>
  );
}
