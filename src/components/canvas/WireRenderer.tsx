import React from 'react';
import { CircuitComponent, Wire } from '../../types/circuit';
import { COMPONENT_CATALOG } from '../catalog/componentDefinitions';

interface WireRendererProps {
  wire: Wire;
  components: CircuitComponent[];
  isSelected: boolean;
  onSelect: (wireId: string, e: React.MouseEvent) => void;
  isSimulationRunning?: boolean;
}

export const WireRenderer: React.FC<WireRendererProps> = ({
  wire,
  components,
  isSelected,
  onSelect,
  isSimulationRunning = false,
}) => {
  // Compute absolute pin coordinates
  const fromComp = components.find((c) => c.id === wire.fromCompId);
  const toComp = components.find((c) => c.id === wire.toCompId);

  if (!fromComp || !toComp) return null;

  const fromMeta = COMPONENT_CATALOG[fromComp.type] || COMPONENT_CATALOG['arduino-uno'];
  const toMeta = COMPONENT_CATALOG[toComp.type] || COMPONENT_CATALOG['arduino-uno'];

  const fromPins = fromComp.pins.length > 0 ? fromComp.pins : fromMeta.pins;
  const toPins = toComp.pins.length > 0 ? toComp.pins : toMeta.pins;

  const fromPin = fromPins.find((p) => p.id === wire.fromPinId) || fromPins[0];
  const toPin = toPins.find((p) => p.id === wire.toPinId) || toPins[0];

  if (!fromPin || !toPin) return null;

  // Helper to rotate relative pin offsets
  const getAbsolutePinPos = (comp: CircuitComponent, pin: { relX: number; relY: number }, meta: any) => {
    const rot = (comp.rotation || 0) * (Math.PI / 180);
    const cx = meta.width / 2;
    const cy = meta.height / 2;
    const dx = pin.relX - cx;
    const dy = pin.relY - cy;
    const rx = dx * Math.cos(rot) - dy * Math.sin(rot) + cx;
    const ry = dx * Math.sin(rot) + dy * Math.cos(rot) + cy;
    return {
      x: comp.x + rx,
      y: comp.y + ry,
    };
  };

  const p1 = getAbsolutePinPos(fromComp, fromPin, fromMeta);
  const p2 = getAbsolutePinPos(toComp, toPin, toMeta);

  // Generate smooth curved Bezier path or orthogonal route
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const curvature = Math.min(60, dist * 0.25);

  const midX = (p1.x + p2.x) / 2;
  const midY = (p1.y + p2.y) / 2 + (dy > 0 ? -curvature : curvature);

  const pathD = `M ${p1.x} ${p1.y} Q ${midX} ${midY} ${p2.x} ${p2.y}`;

  const wireColor = wire.color || '#3b82f6';
  const hasCurrent = isSimulationRunning && (wire.activeState?.voltage || 0) > 0.1;

  return (
    <g
      id={`wire_${wire.id}`}
      className="cursor-pointer group"
      onClick={(e) => onSelect(wire.id, e)}
    >
      {/* Invisible wider hit area for easy clicking */}
      <path d={pathD} fill="none" stroke="transparent" strokeWidth="14" />

      {/* Outer Selection Highlight */}
      {isSelected && (
        <path
          d={pathD}
          fill="none"
          stroke="#38bdf8"
          strokeWidth="8"
          strokeLinecap="round"
          opacity="0.8"
        />
      )}

      {/* Shadow */}
      <path
        d={pathD}
        fill="none"
        stroke="rgba(0,0,0,0.15)"
        strokeWidth="4.5"
        strokeLinecap="round"
        transform="translate(1, 2)"
      />

      {/* Main Wire Insulation */}
      <path
        d={pathD}
        fill="none"
        stroke={wireColor}
        strokeWidth="3.5"
        strokeLinecap="round"
        className="transition-colors"
      />

      {/* Wire Highlight Core */}
      <path
        d={pathD}
        fill="none"
        stroke="rgba(255, 255, 255, 0.4)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Animated Current / Electron Flow Dashed Line when active */}
      {hasCurrent && (
        <path
          d={pathD}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          strokeDasharray="4 8"
          strokeLinecap="round"
          className="animate-pulse"
        />
      )}

      {/* Terminal Solder Joint Rings */}
      <circle cx={p1.x} cy={p1.y} r="3" fill="#cbd5e1" stroke={wireColor} strokeWidth="1.5" />
      <circle cx={p2.x} cy={p2.y} r="3" fill="#cbd5e1" stroke={wireColor} strokeWidth="1.5" />
    </g>
  );
};
