'use client';

import React from 'react';

interface DataPoint {
  date: string;
  value: number;
}

interface Props {
  data: DataPoint[];
  title?: string;
  color?: string;
}

export function StatsChart({ data, title, color = '#3b82f6' }: Props) {
  if (data.length < 2) {
    return (
      <div className="flex items-center justify-center h-48 bg-white/5 rounded-xl border border-white/10 text-white/40 italic">
        Pas assez de données pour afficher le graphique
      </div>
    );
  }

  const width = 400;
  const height = 200;
  const padding = 20;

  const values = data.map(d => d.value);
  const min = Math.min(...values) * 0.9;
  const max = Math.max(...values) * 1.1;
  const range = max - min;

  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * (width - 2 * padding);
    const y = height - padding - ((d.value - min) / range) * (height - 2 * padding);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="flex flex-col gap-2">
      {title && <h4 className="text-sm font-medium opacity-60 uppercase tracking-wider">{title}</h4>}
      <div className="relative h-48 w-full bg-white/5 rounded-xl border border-white/10 p-4">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full"
          preserveAspectRatio="none"
        >
          {/* Grid lines */}
          <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="white" strokeOpacity="0.1" />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="white" strokeOpacity="0.1" />
          
          {/* The line */}
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={points}
          />
          
          {/* Data points */}
          {data.map((d, i) => {
            const x = padding + (i / (data.length - 1)) * (width - 2 * padding);
            const y = height - padding - ((d.value - min) / range) * (height - 2 * padding);
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="4"
                fill={color}
                className="hover:r-6 transition-all cursor-pointer"
              >
                <title>{`${d.date}: ${d.value.toFixed(2)}`}</title>
              </circle>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
