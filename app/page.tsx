'use client';

import { useCallback, useEffect, useState } from 'react';
import { SENSOR_META, getRangeStatus } from '@/lib/constants';
import type { AlertItem, ChartData, HistoryRow, SensorKey, SensorState } from '@/types';

import Header from '@/components/Header';
import TickerTape from '@/components/TickerTape';
import SensorCard from '@/components/SensorCard';
import ChartPanel from '@/components/ChartPanel';
import AeratorPanel from '@/components/AeratorPanel';
import HistoryTable from '@/components/HistoryTable';
import AlertPanel from '@/components/AlertPanel';
import Footer from '@/components/Footer';

// ─── Constants ───────────────────────────────────────────────
const SENSOR_KEYS: SensorKey[] = ['temp', 'ph', 'tds', 'turb'];
const CARD_DELAYS = ['0.05s', '0.1s', '0.15s', '0.2s'];

const INITIAL_SENSOR: SensorState = { temp: 0, ph: 0, tds: 0, turb: 0, aerator: 'off' };
const INITIAL_CHART: ChartData = { temp: [], ph: [], tds: [], turb: [], labels: [] };

// ─── Alert helper ────────────────────────────────────────────
const ALERT_LABELS: { key: SensorKey; label: string }[] = [
    { key: 'temp', label: 'Suhu air di luar batas (26–30°C)' },
    { key: 'ph', label: 'pH air tidak ideal (6.5–8.0)' },
    { key: 'tds', label: 'TDS di luar batas (200–500 ppm)' },
    { key: 'turb', label: 'Kekeruhan air tinggi (>100 NTU)' },
];

function buildAlerts(sensor: SensorState): AlertItem[] {
    return ALERT_LABELS
        .filter(c => !getRangeStatus(c.key, sensor[c.key] as number).ok)
        .map(c => ({
            msg: c.label,
            val: (sensor[c.key] as number).toFixed(c.key === 'ph' ? 2 : 1),
            time: new Date().toLocaleTimeString('id-ID'),
        }));
}

// ─── Page ────────────────────────────────────────────────────
export default function HomePage() {
    const [sensor, setSensor] = useState<SensorState>(INITIAL_SENSOR);
    const [chartData, setChartData] = useState<ChartData>(INITIAL_CHART);
    const [history, setHistory] = useState<HistoryRow[]>([]);
    const [alerts, setAlerts] = useState<AlertItem[]>([]);
    const [connStatus, setConnStatus] = useState<'CONNECTING' | 'LIVE' | 'RETRY' | 'OFFLINE'>(
        'CONNECTING',
    );

    // ─── SSE connection ──────────────────────────────────────
    useEffect(() => {
        const evtSource = new EventSource('/Api/update');

        evtSource.onopen = () => setConnStatus('LIVE');

        evtSource.onmessage = (e) => {
            const parsed: SensorState = JSON.parse(e.data);

            // 1) Update raw sensor state
            setSensor(prev => {
                const next = { ...prev, ...parsed };
                return next;
            });

            // 2) Update chart + history (use functional update to read prev)
            setChartData(prev => {
                const label = new Date().toLocaleTimeString('id-ID', {
                    hour: '2-digit', minute: '2-digit', second: '2-digit',
                });
                const cd = { ...prev };
                SENSOR_KEYS.forEach(k => {
                    cd[k] = [...cd[k], parsed[k] as number].slice(-30);
                });
                cd.labels = [...cd.labels, label].slice(-30);
                return cd;
            });

            setHistory(prev => {
                const row: HistoryRow = {
                    time: new Date().toLocaleTimeString('id-ID'),
                    temp: parsed.temp,
                    ph: parsed.ph,
                    tds: parsed.tds,
                    turb: parsed.turb,
                    aerator: parsed.aerator,
                };
                return [row, ...prev].slice(0, 20);
            });

            // 3) Re-compute alerts
            setAlerts(buildAlerts(parsed));

            // 4) Mark as LIVE on first message
            setConnStatus('LIVE');
        };

        evtSource.onerror = () => {
            setConnStatus(prev => (prev === 'LIVE' ? 'RETRY' : 'OFFLINE'));
        };

        return () => evtSource.close();
    }, []);

    // ─── Aerator control (optimistic local update) ───────────
    const controlAerator = useCallback((cmd: 'ON' | 'OFF') => {
        setSensor(prev => ({ ...prev, aerator: cmd.toLowerCase() }));
    }, []);

    // ─── Derived labels ──────────────────────────────────────
    const mqttLabel = ` ${connStatus === 'LIVE' ? 'Connected' : 'Disconnected'}`;

    return (
        <>
            {/* Background grid */}
            <div className="bg-grid" />

            <Header connStatus={connStatus} mqttLabel={mqttLabel} />
            <TickerTape sensor={sensor} />

            <main style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px', position: 'relative', zIndex: 1 }}>

                <div className="sensor-grid">
                    {SENSOR_KEYS.map((key, i) => (
                        <SensorCard
                            key={key}
                            sensorKey={key}
                            name={SENSOR_META[key].name}
                            unit={SENSOR_META[key].unit}
                            sensor={SENSOR_META[key].sensor}
                            value={sensor[key] as number}
                            sparkData={chartData[key]}
                            animDelay={CARD_DELAYS[i]}
                        />
                    ))}
                </div>

                {/* ── Historical Chart ──────────────────────────── */}
                <ChartPanel chartData={chartData} />

                {/* ── Bottom Grid ───────────────────────────────── */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 380px',
                    gap: 20,
                    marginBottom: 28,
                }}>
                    <AeratorPanel
                        aeratorState={sensor.aerator}
                        onControl={controlAerator}
                    />
                    <HistoryTable history={history} />
                    <AlertPanel alerts={alerts} />
                </div>

            </main>

            <Footer />
        </>
    );
}
