import type { SensorKey, RangeStatus } from '@/types';

// ─── MQTT Configuration (matching ESP32_KolamLele_Siliwangi) ─
export const MQTT_CONFIG = {
  /** HiveMQ public broker via WebSocket Secure (browser compatible) */
  brokerUrl: 'wss://broker.hivemq.com:8884/mqtt',
  /** Mirror of ESP32 client ID for identification */
  espClientId: 'ESP32_KolamLele_Siliwangi',
  /** Browser web client (unique per session) */
  clientId: () => `web_lele_${Math.random().toString(16).slice(2, 8)}`,
  clean: true,
  reconnectPeriod: 3000,
  /** Wildcard subscribe for all sensor topics */
  subscribeTopic: 'lele/sensor/#',
  /** Publish topic for aerator control */
  publishAerator: 'lele/kontrol/aerator',
} as const;

// ─── MQTT Topic → State Key Mapping ──────────────────────────
export const TOPIC_MAP: Record<string, string> = {
  'lele/sensor/suhu_air':  'temp',
  'lele/sensor/ph':        'ph',
  'lele/sensor/tds':       'tds',
  'lele/sensor/turbidity': 'turb',
  'lele/sensor/aerator':   'aerator',
};

// ─── Sensor Ideal Ranges ──────────────────────────────────────
export const RANGES: Record<SensorKey, { min: number; max: number; unit: string; label: string }> = {
  temp: { min: 26,  max: 30,  unit: '°C',  label: 'Suhu Air' },
  ph:   { min: 6.5, max: 8.0, unit: '',    label: 'pH Air'   },
  tds:  { min: 200, max: 500, unit: ' ppm',label: 'TDS'      },
  turb: { min: 0,   max: 100, unit: ' NTU',label: 'Turbidity'},
};

// ─── Sensor Accent Colors ─────────────────────────────────────
export const SENSOR_COLORS: Record<SensorKey, string> = {
  temp: '#FF3B3B',
  ph:   '#00E5FF',
  tds:  '#00FF88',
  turb: '#FF6B00',
};

// ─── Sensor Metadata ──────────────────────────────────────────
export const SENSOR_META: Record<SensorKey, { name: string; unit: string; sensor: string }> = {
  temp: { name: 'Suhu Air',                  unit: '°C',  sensor: 'DS18B20' },
  ph:   { name: 'pH Air',                    unit: 'pH',  sensor: 'SEN0161' },
  tds:  { name: 'TDS — Total Dissolved Solid', unit: 'ppm', sensor: 'SEN0244' },
  turb: { name: 'Kekeruhan Air',              unit: 'NTU', sensor: 'SEN0189' },
};

// ─── Initial State ────────────────────────────────────────────
export const INITIAL_SENSOR: Record<SensorKey, number> = {
  temp: 28.5,
  ph:   7.2,
  tds:  310,
  turb: 45,
};

// ─── Helper: get status for a sensor value ───────────────────
export function getRangeStatus(key: SensorKey, val: number): RangeStatus {
  const r = RANGES[key];
  if (val < r.min || val > r.max)
    return { label: key === 'turb' ? 'KERUH' : 'BAHAYA', ok: false };
  if (key === 'turb') return { label: val < 30 ? 'JERNIH' : 'NORMAL', ok: true };
  return { label: 'NORMAL', ok: true };
}
