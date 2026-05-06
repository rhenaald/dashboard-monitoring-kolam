'use client';

import { useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import type { ChartData, SensorKey } from '@/types';
import { SENSOR_COLORS } from '@/lib/constants';
import styles from './ChartPanel.module.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

interface ChartPanelProps {
  chartData: ChartData;
}

const TABS: { key: SensorKey; label: string; axisLabel: string }[] = [
  { key: 'temp', label: 'SUHU',     axisLabel: 'Suhu Air (°C)' },
  { key: 'ph',   label: 'pH',       axisLabel: 'pH Air'         },
  { key: 'tds',  label: 'TDS',      axisLabel: 'TDS (ppm)'      },
  { key: 'turb', label: 'TURBIDITY',axisLabel: 'Turbidity (NTU)'},
];

export default function ChartPanel({ chartData }: ChartPanelProps) {
  const [active, setActive] = useState<SensorKey>('temp');

  const tab = TABS.find(t => t.key === active)!;
  const color = SENSOR_COLORS[active];

  const data = {
    labels: chartData.labels,
    datasets: [
      {
        label: tab.axisLabel,
        data: chartData[active],
        borderColor: color,
        backgroundColor: color + '22',
        borderWidth: 2.5,
        pointRadius: 3,
        pointBackgroundColor: color,
        fill: true,
        tension: 0.3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: {
        grid: { color: 'rgba(0,0,0,0.06)', lineWidth: 1 },
        ticks: { font: { family: "'Space Mono'", size: 9 }, color: '#888', maxTicksLimit: 8 },
      },
      y: {
        grid: { color: 'rgba(0,0,0,0.06)', lineWidth: 1 },
        ticks: { font: { family: "'Space Mono'", size: 9 }, color: '#888' },
      },
    },
  } as const;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <span className={styles.title}>GRAFIK HISTORIS</span>
        <div className={styles.tabs}>
          {TABS.map(t => (
            <button
              key={t.key}
              className={`${styles.tab} ${active === t.key ? styles.active : ''}`}
              onClick={() => setActive(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.body}>
        <Line data={data} options={options} />
      </div>
    </div>
  );
}
