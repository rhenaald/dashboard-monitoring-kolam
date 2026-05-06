'use client';

import { useRef, useEffect } from 'react';

interface SparkLineProps {
  data: number[];
  color: string;
  height?: number;
}

export default function SparkLine({ data, color, height = 48 }: SparkLineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length < 2) return;

    const W = canvas.clientWidth || canvas.offsetWidth;
    const H = height;
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, W, H);
    const min = Math.min(...data) * 0.97;
    const max = Math.max(...data) * 1.03;
    const range = max - min || 1;

    const pts: [number, number][] = data.map((v, i) => [
      (i / (data.length - 1)) * W,
      H - ((v - min) / range) * (H - 8) - 4,
    ]);

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    // Fill area
    ctx.lineTo(pts[pts.length - 1][0], H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fillStyle = color + '22';
    ctx.fill();
  }, [data, color, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: `${height}px`, display: 'block', marginTop: 12 }}
    />
  );
}
