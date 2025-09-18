'use client';

import { EntropyVector } from '@/lib/physics/DecisionPhysics';

interface RadarChartProps {
  vector: EntropyVector;
  originalVector?: EntropyVector;
  validationScores?: any[];
}

export function RadarChart({ vector, originalVector, validationScores }: RadarChartProps) {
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
  const size = 320;
  const center = size / 2;
  const radius = size * 0.35;

  // Calculate points for the adjusted polygon
  const angleStep = (Math.PI * 2) / dimensions.length;
  const points = vector.map((value, i) => {
    const angle = angleStep * i - Math.PI / 2;
    const r = radius * value;
    return {
      x: center + Math.cos(angle) * r,
      y: center + Math.sin(angle) * r
    };
  });

  // Calculate points for original values if provided
  const originalPoints = originalVector ? originalVector.map((value, i) => {
    const angle = angleStep * i - Math.PI / 2;
    const r = radius * value;
    return {
      x: center + Math.cos(angle) * r,
      y: center + Math.sin(angle) * r
    };
  }) : null;

  const polygonPoints = points.map(p => `${p.x},${p.y}`).join(' ');
  const originalPolygonPoints = originalPoints ? originalPoints.map(p => `${p.x},${p.y}`).join(' ') : '';

  return (
    <div className="flex flex-col items-center">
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

        {/* Original data polygon (if different from adjusted) */}
        {originalPolygonPoints && originalPolygonPoints !== polygonPoints && (
          <polygon
            points={originalPolygonPoints}
            fill="none"
            stroke="#666666"
            strokeWidth={1}
            strokeDasharray="4 2"
            opacity={0.5}
          />
        )}

        {/* Adjusted data polygon */}
        <polygon
          points={polygonPoints}
          fill="url(#gradient)"
          fillOpacity={0.3}
          stroke="url(#gradient)"
          strokeWidth={2}
        />

        {/* Gradient definitions */}
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4CAF50" />
            <stop offset="100%" stopColor="#2196F3" />
          </linearGradient>
          <linearGradient id="contradictionGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFA726" />
            <stop offset="100%" stopColor="#FF7043" />
          </linearGradient>
        </defs>

        {/* Dimension labels with validation indicators */}
        {dimensions.map((label, i) => {
          const angle = angleStep * i - Math.PI / 2;
          const labelRadius = radius + 35;
          const x = center + Math.cos(angle) * labelRadius;
          const y = center + Math.sin(angle) * labelRadius;
          const validation = validationScores?.[i];
          const hasContradiction = validation?.contradiction;

          return (
            <g key={i}>
              <text
                x={x}
                y={y}
                fill={hasContradiction ? '#FFA726' : 'currentColor'}
                fontSize="12"
                textAnchor="middle"
                dominantBaseline="middle"
                className={hasContradiction ? 'text-yellow-500' : 'text-gray-400'}
              >
                {label}
              </text>
              {hasContradiction && (
                <text
                  x={x}
                  y={y + 12}
                  fill="#FFA726"
                  fontSize="10"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  ⚠
                </text>
              )}
            </g>
          );
        })}

        {/* Original data points (gray dots) */}
        {originalPoints && originalPoints.map((p, i) => {
          const validation = validationScores?.[i];
          if (validation && Math.abs(p.x - points[i].x) > 2 || Math.abs(p.y - points[i].y) > 2) {
            return (
              <circle
                key={`orig-${i}`}
                cx={p.x}
                cy={p.y}
                r={3}
                fill="none"
                stroke="#666666"
                strokeWidth={1}
                opacity={0.5}
              />
            );
          }
          return null;
        })}

        {/* Adjusted data points */}
        {points.map((p, i) => {
          const validation = validationScores?.[i];
          const hasContradiction = validation?.contradiction;

          return (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={4}
              fill={hasContradiction ? '#FFA726' : '#4CAF50'}
              stroke={hasContradiction ? '#FF7043' : '#2196F3'}
              strokeWidth={2}
            />
          );
        })}
      </svg>

      {/* Legend */}
      {originalVector && (
        <div className="mt-4 flex gap-4 text-xs text-gray-400">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-green-500 to-blue-500"></div>
            <span>Validated</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full border border-gray-600"></div>
            <span>Original</span>
          </div>
          {validationScores?.some(v => v.contradiction) && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span>Contradiction</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}