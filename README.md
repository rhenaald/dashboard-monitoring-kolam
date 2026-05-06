# 🐟 Kolam Lele — Smart Water Monitor (Next.js)

Dashboard monitoring kualitas air kolam lele berbasis IoT dengan koneksi MQTT real-time ke ESP32.

## 🔧 Konfigurasi MQTT

| Parameter | Nilai |
|-----------|-------|
| Broker    | `broker.hivemq.com` |
| Port (WSS)| `8884` |
| ESP32 Client ID | `ESP32_KolamLele_Siliwangi` |
| Subscribe | `lele/sensor/#` |
| Publish aerator | `lele/kontrol/aerator` |

### Topics yang di-subscribe:
| Topic | Sensor | Key |
|-------|--------|-----|
| `lele/sensor/suhu_air`  | DS18B20  | `temp` |
| `lele/sensor/ph`        | SEN0161  | `ph` |
| `lele/sensor/tds`       | SEN0244  | `tds` |
| `lele/sensor/turbidity` | SEN0189  | `turb` |
| `lele/sensor/aerator`   | Status   | `aerator` |

## 📁 Struktur Komponen

```
app/
├── layout.tsx          # Root layout + metadata
├── globals.css         # CSS global (variabel, animasi)
└── page.tsx            # Halaman utama (compose semua komponen)

components/
├── Header.tsx          # Header sticky + status MQTT
├── TickerTape.tsx      # Ticker berjalan nilai sensor
├── SparkLine.tsx       # Mini chart canvas (pure canvas API)
├── SensorCard.tsx      # Card per sensor + sparkline
├── ChartPanel.tsx      # Grafik historis (Chart.js)
├── AeratorPanel.tsx    # Kontrol aerator ON/OFF
├── HistoryTable.tsx    # Tabel riwayat 20 rekaman terakhir
├── AlertPanel.tsx      # Panel notifikasi kritis
└── Footer.tsx          # Footer + real-time clock

hooks/
└── useMQTT.ts          # Custom hook: koneksi + state + demo mode

lib/
└── constants.ts        # Config MQTT, RANGES, helper getRangeStatus

types/
└── index.ts            # TypeScript interfaces
```

## 🚀 Cara Menjalankan

```bash
# Install dependencies
npm install

# Jalankan development server
npm run dev

# Build production
npm run build
npm start
```

Buka [http://localhost:3000](http://localhost:3000)

## ✨ Fitur

- **Real-time MQTT** via WebSocket Secure (`wss://broker.hivemq.com:8884`)
- **Demo mode** otomatis jika MQTT tidak terhubung (simulasi data setiap 5 detik)
- **4 sensor cards** dengan sparkline canvas, progress bar, dan status badge
- **Grafik historis** (Chart.js) dengan tab suhu / pH / TDS / turbidity
- **Kontrol aerator** publish ke `lele/kontrol/aerator`
- **Alert panel** — notifikasi kritis jika parameter di luar batas
- **Riwayat data** — tabel 20 rekaman terakhir
- **Ticker tape** — scrolling bar nilai sensor real-time
- **Responsive** — breakpoint tablet dan mobile

## 🌡️ Batas Parameter Normal

| Sensor | Min | Max | Satuan |
|--------|-----|-----|--------|
| Suhu Air | 26 | 30 | °C |
| pH Air | 6.5 | 8.0 | — |
| TDS | 200 | 500 | ppm |
| Turbidity | 0 | 100 | NTU |
