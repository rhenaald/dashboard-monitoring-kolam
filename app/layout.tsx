import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'KOLAM LELE — Smart Water Monitor',
  description: 'IoT monitoring kualitas air kolam lele via MQTT + ESP32',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
