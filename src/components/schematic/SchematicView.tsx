import React, { useRef } from 'react';
import { CircuitComponent, Wire } from '../../types/circuit';
import { COMPONENT_CATALOG } from '../catalog/componentDefinitions';
import { Download, Printer, Cpu, FileText, Zap } from 'lucide-react';

interface SchematicViewProps {
  isOpen: boolean;
  onClose: () => void;
  components: CircuitComponent[];
  wires: Wire[];
  projectName?: string;
}

export const SchematicView: React.FC<SchematicViewProps> = ({
  isOpen,
  onClose,
  components,
  wires,
  projectName = 'Tinkered Electronic Circuit',
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  if (!isOpen) return null;

  const handleExportSvg = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectName.toLowerCase().replace(/\s+/g, '_')}_schematic.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="flex flex-col w-full max-w-5xl h-[85vh] bg-[#161616] rounded-lg border border-gray-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#1e1e1e] border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                EDA Schematic Diagram
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#222] text-amber-400 font-mono border border-gray-700">
                  IEEE Standard
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Symbolic electronic schematic with net connections & reference designators
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportSvg}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#222] hover:bg-[#282828] border border-gray-700 text-gray-200 text-xs font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export SVG</span>
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded text-gray-400 hover:text-gray-200 hover:bg-[#222] text-xs font-medium ml-2"
            >
              Close
            </button>
          </div>
        </div>

        {/* Schematic Drawing Sheet */}
        <div className="flex-1 bg-[#0F0F0F] p-6 overflow-auto flex items-center justify-center">
          <svg
            ref={svgRef}
            viewBox="0 0 950 620"
            className="w-full h-full max-w-4xl bg-white border-2 border-gray-400 shadow-xl rounded-sm"
          >
            {/* Title Block Border */}
            <rect x="15" y="15" width="920" height="590" fill="none" stroke="#0f172a" strokeWidth="2" />
            <rect x="620" y="525" width="315" height="80" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.5" />
            <text x="630" y="545" fill="#0f172a" fontSize="11" fontWeight="bold">
              TITLE: {projectName}
            </text>
            <text x="630" y="565" fill="#475569" fontSize="9">
              SHEET: 1 OF 1 | REV: 1.0
            </text>
            <text x="630" y="585" fill="#475569" fontSize="9">
              GENERATOR: Tinkered Circuits AI Studio
            </text>
            <text x="630" y="600" fill="#64748b" fontSize="8">
              DATE: {new Date().toLocaleDateString()}
            </text>

            {/* Grid Dots */}
            {Array.from({ length: 45 }).map((_, col) =>
              Array.from({ length: 28 }).map((_, row) => (
                <circle
                  key={`${col}_${row}`}
                  cx={30 + col * 20}
                  cy={30 + row * 20}
                  r="0.75"
                  fill="#cbd5e1"
                />
              ))
            )}

            {/* Render Schematic Components */}
            {components.map((comp, idx) => {
              const meta = COMPONENT_CATALOG[comp.type] || COMPONENT_CATALOG['arduino-uno'];
              const desig = `${comp.type.startsWith('arduino') || comp.type.startsWith('esp') ? 'U' : comp.type.startsWith('res') ? 'R' : comp.type.startsWith('led') ? 'D' : 'J'}${idx + 1}`;

              return (
                <g key={comp.id} transform={`translate(${comp.x}, ${comp.y})`}>
                  {/* Schematic Box / Symbol */}
                  <rect
                    x="0"
                    y="0"
                    width={meta.width}
                    height={meta.height}
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                  <text
                    x="10"
                    y="20"
                    fill="#0f172a"
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {desig}: {comp.label || meta.name}
                  </text>

                  {/* Pins & Net Labels */}
                  {comp.pins.map((pin) => (
                    <g key={pin.id} transform={`translate(${pin.relX}, ${pin.relY})`}>
                      <circle cx="0" cy="0" r="3" fill="#0f172a" />
                      <line x1="0" y1="0" x2="0" y2="8" stroke="#0f172a" strokeWidth="1.5" />
                      <text
                        x="0"
                        y="-5"
                        fill="#334155"
                        fontSize="7"
                        fontWeight="600"
                        textAnchor="middle"
                        fontFamily="monospace"
                      >
                        {pin.label || pin.name}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })}

            {/* Wires */}
            {wires.map((wire) => {
              const fromComp = components.find((c) => c.id === wire.fromCompId);
              const toComp = components.find((c) => c.id === wire.toCompId);
              if (!fromComp || !toComp) return null;

              const fromPin = fromComp.pins.find((p) => p.id === wire.fromPinId) || fromComp.pins[0];
              const toPin = toComp.pins.find((p) => p.id === wire.toPinId) || toComp.pins[0];
              if (!fromPin || !toPin) return null;

              const p1x = fromComp.x + fromPin.relX;
              const p1y = fromComp.y + fromPin.relY;
              const p2x = toComp.x + toPin.relX;
              const p2y = toComp.y + toPin.relY;

              const midX = (p1x + p2x) / 2;

              return (
                <g key={wire.id}>
                  <path
                    d={`M ${p1x} ${p1y} H ${midX} V ${p2y} H ${p2x}`}
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2"
                  />
                  <circle cx={p1x} cy={p1y} r="2.5" fill="#0284c7" />
                  <circle cx={p2x} cy={p2y} r="2.5" fill="#0284c7" />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
