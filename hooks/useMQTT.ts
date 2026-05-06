'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import type { SensorState, ChartData, HistoryRow, AlertItem, SensorKey } from '@/types';
import {
  MQTT_CONFIG,
  TOPIC_MAP,
  INITIAL_SENSOR,
  RANGES,
  getRangeStatus,
} from '@/lib/constants';

// ─── Types ────────────────────────────────────────────────────
export interface MqttState {
  sensor: SensorState;
  connected: boolean;
  mqttLabel: string;
  connStatus: 'CONNECTING' | 'LIVE' | 'RETRY' | 'OFFLINE' | 'DEMO';
  chartData: ChartData;
  history: HistoryRow[];
  alerts: AlertItem[];
}

// ─── Hook ─────────────────────────────────────────────────────
export function useMQTT() {
  const clientRef = useRef<import('mqtt').MqttClient | null>(null);

  const [state, setState] = useState<MqttState>({
    sensor: { ...INITIAL_SENSOR, aerator: 'off' },
    connected: false,
    mqttLabel: `MQTT: ${MQTT_CONFIG.brokerUrl}`,
    connStatus: 'CONNECTING',
    chartData: { temp: [], ph: [], tds: [], turb: [], labels: [] },
    history: [],
    alerts: [],
  });

  // ─── Alert checker ────────────────────────────────────────
  const checkAlerts = useCallback((sensor: SensorState): AlertItem[] => {
    const checks: { key: SensorKey; label: string }[] = [
      { key: 'temp', label: 'Suhu air di luar batas (26–30°C)' },
      { key: 'ph',   label: 'pH air tidak ideal (6.5–8.0)' },
      { key: 'tds',  label: 'TDS di luar batas (200–500 ppm)' },
      { key: 'turb', label: 'Kekeruhan air tinggi (>100 NTU)' },
    ];
    return checks
      .filter(c => !getRangeStatus(c.key, sensor[c.key] as number).ok)
      .map(c => ({
        msg: c.label,
        val: (sensor[c.key] as number).toFixed(c.key === 'ph' ? 2 : 1),
        time: new Date().toLocaleTimeString('id-ID'),
      }));
  }, []);

  // ─── Push to chart + history ──────────────────────────────
  const pushData = useCallback((sensor: SensorState) => {
    const label = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    const time = new Date().toLocaleTimeString('id-ID');

    setState(prev => {
      const cd = { ...prev.chartData };
      (['temp', 'ph', 'tds', 'turb'] as SensorKey[]).forEach(k => {
        cd[k] = [...cd[k], sensor[k] as number].slice(-30);
      });
      cd.labels = [...cd.labels, label].slice(-30);

      const newRow: HistoryRow = {
        time,
        temp: sensor.temp,
        ph: sensor.ph,
        tds: sensor.tds,
        turb: sensor.turb,
        aerator: sensor.aerator,
      };
      const history = [newRow, ...prev.history].slice(0, 20);

      return { ...prev, chartData: cd, history };
    });
  }, []);

  // ─── MQTT init ───
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        // Dynamic import – MQTT is browser-onlyS
        const mqttLib = await import('mqtt');

        if (cancelled) return;

        const client = mqttLib.connect(MQTT_CONFIG.brokerUrl, {
          clientId: MQTT_CONFIG.clientId(),
          clean: MQTT_CONFIG.clean,
          reconnectPeriod: MQTT_CONFIG.reconnectPeriod,
        });

        clientRef.current = client;

        client.on('connect', () => {
          if (cancelled) return;
          client.subscribe(MQTT_CONFIG.subscribeTopic, err => {
            if (err) console.warn('Subscribe error:', err);
          });
          setState(prev => ({
            ...prev,
            connected: true,
            connStatus: 'LIVE',
            mqttLabel: `MQTT: broker.hivemq.com ✓`,
          }));
        });

        client.on('reconnect', () => {
          if (!cancelled)
            setState(prev => ({ ...prev, connStatus: 'RETRY', connected: false }));
        });

        client.on('error', err => {
          console.warn('MQTT error:', err.message);
          if (!cancelled)
            setState(prev => ({ ...prev, connStatus: 'RETRY', connected: false }));
        });

        client.on('offline', () => {
          if (!cancelled)
            setState(prev => ({ ...prev, connStatus: 'OFFLINE', connected: false }));
        });

        client.on('message', (topic: string, payload: Buffer) => {
          if (cancelled) return;
          const raw = payload.toString();
          const key = TOPIC_MAP[topic];
          if (!key) return;

          setState(prev => {
            const sensor = { ...prev.sensor };
            if (key === 'aerator') {
              sensor.aerator = raw;
            } else {
              const val = parseFloat(raw);
              if (!isNaN(val)) (sensor as Record<string, number | string>)[key] = val;
            }
            const alerts = checkAlerts(sensor);
            return { ...prev, sensor, alerts };
          });

          // Push to chart only for numeric sensors
          if (key !== 'aerator') {
            setState(prev => {
              pushData(prev.sensor);
              return prev;
            });
          }
        });
      } catch (e) {
        console.warn('MQTT init failed, switching to demo mode', e);
        if (!cancelled)
        {
          console.warn('MQTT init failed, switching to demo mode', e);
          setState(prev => ({ ...prev, connStatus: 'DEMO', connected: false }));
        }
          
      }
    }

    init();

    return () => {
      cancelled = true;
      if (clientRef.current) {
        clientRef.current.end(true);
        clientRef.current = null;
      }
    };
  }, [checkAlerts, pushData]);

  // ─── Aerator control publish ──────────────────────────────
  const controlAerator = useCallback((cmd: 'ON' | 'OFF') => {
    const client = clientRef.current;
    if (client?.connected) {
      client.publish(MQTT_CONFIG.publishAerator, cmd);
    }
    setState(prev => ({
      ...prev,
      sensor: { ...prev.sensor, aerator: cmd.toLowerCase() },
    }));
  }, []);

  // ─── Demo simulation (when not connected) ────────────────
  // useEffect(() => {
  //   const jitter = (base: number, range: number) => base + (Math.random() - 0.5) * range;

  //   // Prime initial sparkline data
  //   setState(prev => {
  //     const cd = { ...prev.chartData };
  //     for (let i = 0; i < 10; i++) {
  //       cd.temp.push(28 + Math.random() * 2);
  //       cd.ph.push(7 + Math.random() * 0.6);
  //       cd.tds.push(290 + Math.random() * 40);
  //       cd.turb.push(40 + Math.random() * 20);
  //       cd.labels.push(`—`);
  //     }
  //     return { ...prev, chartData: cd };
  //   });

  //   const interval = setInterval(() => {
  //     setState(prev => {
  //       // Only simulate if disconnected
  //       if (prev.connected) return prev;

  //       const sensor: SensorState = {
  //         temp: jitter(28.5, 3.5),
  //         ph: jitter(7.2, 1.8),
  //         tds: jitter(310, 200),
  //         turb: jitter(45, 90),
  //         aerator: prev.sensor.aerator,
  //       };

  //       const label = new Date().toLocaleTimeString('id-ID', {
  //         hour: '2-digit', minute: '2-digit', second: '2-digit',
  //       });
  //       const cd = { ...prev.chartData };
  //       (['temp', 'ph', 'tds', 'turb'] as SensorKey[]).forEach(k => {
  //         cd[k] = [...cd[k], sensor[k] as number].slice(-30);
  //       });
  //       cd.labels = [...cd.labels, label].slice(-30);

  //       const newRow: HistoryRow = {
  //         time: new Date().toLocaleTimeString('id-ID'),
  //         ...sensor,
  //       };
  //       const history = [newRow, ...prev.history].slice(0, 20);
  //       const alerts = checkAlerts(sensor);

  //       return { ...prev, sensor, chartData: cd, history, alerts };
  //     });
  //   }, 5000);

  //   return () => clearInterval(interval);
  // }, [checkAlerts]);

  return { state, controlAerator };
}

