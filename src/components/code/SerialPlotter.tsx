import React, { useMemo } from 'react';
import { SerialPlotPoint } from '../../types/circuit';
import { Activity } from 'lucide-react';

interface SerialPlotterProps {
  data: SerialPlotPoint[];
  isSimulationRunning: boolean;
}

export const SerialPlotter: React.FC<SerialPlotterProps> = ({ data, isSimulationRunning }) => {
  const channelColors = ['#38bdf8', '#4ade80', '#facc15', '#f87171'];

  // Identify channels
  const channels = useMemo(() => {
    const set = new Set<string>();
    data.forEach((d) => {
      Object.keys(d.values).forEach((k) => set.add(k));
    });
    return Array.from(set);
  }, [data]);

  // Compute min/max for scaling
  const { minVal, maxVal } = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    data.forEach((d) => {
      Object.values(d.values).forEach((v) => {
        const num = Number(v);
        if (!isNaN(num)) {
          if (num < min) min = num;
          if (num > max) max = num;
        }
      });
    });
    if (min === Infinity) return { minVal: 0, maxVal: 1023 };
    const range = max - min;
    const padding = range === 0 ? 10 : range * 0.1;
    return { minVal: min - padding, maxVal: max + padding };
  }, [data]);

  const width = 800;
  const height = 360;
  const padLeft = 50;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 30;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  // Generate SVG path for each channel
  const paths = useMemo(() => {
    if (data.length < 2) return [];

    return channels.map((ch, chIdx) => {
      const pts = data.map((d, i) => {
        const x = padLeft + (i / (data.length - 1)) * plotW;
        const val = d.values[ch] ?? minVal;
        const y = padTop + plotH - ((val - minVal) / (maxVal - minVal || 1)) * plotH;
        return `${x},${y}`;
      });
      return {
        channel: ch,
        color: channelColors[chIdx % channelColors.length],
        d: `M ${pts.join(' L ')}`,
        currentVal: data[data.length - 1]?.values[ch] ?? 0,
      };
    });
  }, [data, channels, minVal, maxVal, plotW, plotH]);

  return (
    <div className="flex flex-col w-full h-full bg-[#0F0F0F] p-4 text-gray-200">
      {/* Plotter Header & Channel Legends */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-gray-300">
            Real-Time Oscilloscope & Telemetry Plotter
          </span>
        </div>

        <div className="flex items-center gap-4">
          {paths.map((p) => (
            <div key={p.channel} className="flex items-center gap-1.5 text-xs font-mono">
              <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: p.color }} />
              <span className="text-gray-400">{p.channel}:</span>
              <span className="font-bold text-gray-200">{p.currentVal.toFixed(1)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SVG Canvas Plot */}
      <div className="flex-1 flex items-center justify-center p-2">
        {data.length < 2 ? (
          <div className="text-center text-gray-600 text-xs">
            <p>Waiting for numeric Serial output stream...</p>
            <p className="mt-1 text-gray-700 font-mono">Serial.println(sensorValue);</p>
          </div>
        ) : (
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[400px]">
            {/* Grid lines */}
            {Array.from({ length: 5 }).map((_, i) => {
              const y = padTop + (i / 4) * plotH;
              const val = maxVal - (i / 4) * (maxVal - minVal);
              return (
                <g key={i}>
                  <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="#262626" strokeDasharray="3 3" />
                  <text x={padLeft - 8} y={y + 3} fill="#6b7280" fontSize="9" textAnchor="end" fontFamily="monospace">
                    {val.toFixed(0)}
                  </text>
                </g>
              );
            })}

            {/* Render Signal Waveform Lines */}
            {paths.map((p) => (
              <path
                key={p.channel}
                d={p.d}
                fill="none"
                stroke={p.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        )}
      </div>
    </div>
  );
};
