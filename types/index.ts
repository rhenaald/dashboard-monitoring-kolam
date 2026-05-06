// ─── Sensor State ────────────────────────────────────────────
export interface SensorState {
  temp: number;
  ph: number;
  tds: number;
  turb: number;
  aerator: string;
}

// ─── Chart / History ─────────────────────────────────────────
export interface ChartData {
  temp: number[];
  ph: number[];
  tds: number[];
  turb: number[];
  labels: string[];
}

export interface HistoryRow {
  time: string;
  temp: number;
  ph: number;
  tds: number;
  turb: number;
  aerator: string;
}

// ─── Alert ───────────────────────────────────────────────────
export interface AlertItem {
  msg: string;
  val: string;
  time: string;
}

// ─── Misc ────────────────────────────────────────────────────
export type SensorKey = 'temp' | 'ph' | 'tds' | 'turb';

export interface RangeStatus {
  label: string;
  ok: boolean;
}
