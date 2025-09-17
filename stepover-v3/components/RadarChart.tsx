'use client';

import { EntropyVector } from '@/lib/physics/DecisionPhysics';

interface RadarChartProps {
  vector: EntropyVector;
}

export function RadarChart({ vector }: RadarChartProps) {
  const dimensions = [
    'Loss',
    'Uncertainty',
    'Time',
    'Options',
    'Identity',
    'Social',
    'Cognitive'
  ];

  // Simple SVG radar chart
  const size = 300;
  const center = size / 2;
  const radius = size * 0.4;

  // Calculate points for the polygon
  const angleStep = (Math.PI * 2) / dimensions.length;
  const points = vector.map((value, i) => {
    const angle = angleStep * i - Math.PI / 2;
    const r = radius * value;
    return {
      x: center + Math.cos(angle) * r,
      y: center + Math.sin(angle) * r
    };
  });

  const polygonPoints = points.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div className="flex justify-center">
      <svg width={size} height={size} className="text-gray-600">
        {/* Grid circles */}
        {[0.25, 0.5, 0.75, 1].map((scale) => (
          <circle
            key={scale}
            cx={center}
            cy={center}
            r={radius * scale}
            fill="none"
            stroke="currentColor"
            strokeOpacity={0.2}
          />
        ))}

        {/* Dimension lines */}
        {dimensions.map((_, i) => {
          const angle = angleStep * i - Math.PI / 2;
          const x2 = center + Math.cos(angle) * radius;
          const y2 = center + Math.sin(angle) * radius;
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeOpacity={0.2}
            />
          );
        })}

        {/* Data polygon */}
        <polygon
          points={polygonPoints}
          fill="url(#gradient)"
          fillOpacity={0.3}
          stroke="url(#gradient)"
          strokeWidth={2}
        />

        {/* Gradient definition */}
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4CAF50" />
            <stop offset="100%" stopColor="#2196F3" />
          </linearGradient>
        </defs>

        {/* Dimension labels */}
        {dimensions.map((label, i) => {
          const angle = angleStep * i - Math.PI / 2;
          const labelRadius = radius + 20;
          const x = center + Math.cos(angle) * labelRadius;
          const y = center + Math.sin(angle) * labelRadius;
          return (
            <text
              key={i}
              x={x}
              y={y}
              fill="currentColor"
              fontSize="12"
              textAnchor="middle"
              dominantBaseline="middle"
              className="text-gray-400"
            >
              {label}
            </text>
          );
        })}

        {/* Data points */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={4}
            fill="#4CAF50"
            stroke="#2196F3"
            strokeWidth={2}
          />
        ))}
      </svg>
    </div>
  );
}