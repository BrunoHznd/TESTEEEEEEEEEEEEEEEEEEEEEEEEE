import React from 'react';

interface SpeedometerProps {
  label: string;
  value?: number | null;
  max?: number; // max scale in Mbps
  color?: string; // tailwind color e.g., 'emerald', 'blue', 'red'
}

// Simple semicircle speedometer using SVG
export default function Speedometer({ label, value, max = 1000, color = 'emerald' }: SpeedometerProps) {
  const safeVal = typeof value === 'number' && isFinite(value) ? Math.max(0, Math.min(value, max)) : 0;
  const pct = safeVal / max; // 0..1
  const angle = pct * Math.PI; // 0..π
  const radius = 80;
  const cx = 100;
  const cy = 100;
  const x = cx - radius * Math.cos(angle);
  const y = cy - radius * Math.sin(angle);
  const largeArcFlag = 0; // semicircle only

  const pathD = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${cx + radius} ${cy}`;

  const needleLen = 70;
  const nx = cx - needleLen * Math.cos(angle);
  const ny = cy - needleLen * Math.sin(angle);

  const colorMap: Record<string, string> = {
    emerald: '#10b981',
    blue: '#3b82f6',
    red: '#ef4444',
    yellow: '#f59e0b',
    purple: '#8b5cf6',
  };

  const strokeColor = colorMap[color] || colorMap.emerald;

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width={200} height={120} viewBox="0 0 200 120">
        {/* Gauge arc */}
        <path d={pathD} fill="none" stroke="#e5e7eb" strokeWidth={12} strokeLinecap="round" />
        {/* Filled arc proportional to value */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${x} ${y}`}
          fill="none"
          stroke={strokeColor}
          strokeWidth={12}
          strokeLinecap="round"
        />
        {/* Ticks */}
        {Array.from({ length: 6 }).map((_, i) => {
          const a = (i / 5) * Math.PI;
          const tx1 = cx - (radius + 2) * Math.cos(a);
          const ty1 = cy - (radius + 2) * Math.sin(a);
          const tx2 = cx - (radius - 8) * Math.cos(a);
          const ty2 = cy - (radius - 8) * Math.sin(a);
          return <line key={i} x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#9ca3af" strokeWidth={2} />;
        })}
        {/* Needle */}
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#111827" strokeWidth={3} />
        <circle cx={cx} cy={cy} r={4} fill="#111827" />
      </svg>
      <div className="text-center -mt-2">
        <div className="text-sm text-gray-500">{label}</div>
        <div className="text-xl font-semibold text-gray-900">{safeVal.toFixed(2)} Mbps</div>
      </div>
    </div>
  );
}
