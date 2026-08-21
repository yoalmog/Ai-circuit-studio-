import React, { useRef, useState, useEffect, useCallback } from 'react';
import { CircuitComponent, Pin, Wire, SimulationState } from '../../types/circuit';
import { ComponentRenderer } from './ComponentRenderer';
import { WireRenderer } from './WireRenderer';
import { COMPONENT_CATALOG } from '../catalog/componentDefinitions';
import { ZoomIn, ZoomOut, Maximize2, Trash2, RotateCw, Copy, Activity } from 'lucide-react';

interface CircuitCanvasProps {
  components: CircuitComponent[];
  wires: Wire[];
  simulationState: SimulationState;
  selectedCompId: string | null;
  selectedWireId: string | null;
  onSelectComponent: (id: string | null) => void;
  onSelectWire: (id: string | null) => void;
  onUpdateComponentPosition: (id: string, x: number, y: number) => void;
  onRotateComponent: (id: string) => void;
  onDeleteComponent: (id: string) => void;
  onDeleteWire: (id: string) => void;
  onDuplicateComponent: (id: string) => void;
  onAddWire: (wire: Wire) => void;
  onUpdateComponentProperty: (id: string, props: Record<string, any>) => void;
  currentWireColor: string;
  onChangeWireColor: (color: string) => void;
  isProbeActive: boolean;
  onToggleProbe: () => void;
}

export const CircuitCanvas: React.FC<CircuitCanvasProps> = ({
  components,
  wires,
  simulationState,
  selectedCompId,
  selectedWireId,
  onSelectComponent,
  onSelectWire,
  onUpdateComponentPosition,
  onRotateComponent,
  onDeleteComponent,
  onDeleteWire,
  onDuplicateComponent,
  onAddWire,
  onUpdateComponentProperty,
  currentWireColor,
  onChangeWireColor,
  isProbeActive,
  onToggleProbe,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 40, y: 30 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Dragging Component state
  const [draggingCompId, setDraggingCompId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Wire Drawing state
  const [drawingWireFrom, setDrawingWireFrom] = useState<{ compId: string; pin: Pin } | null>(null);
  const [mouseCanvasPos, setMouseCanvasPos] = useState({ x: 0, y: 0 });
  const [hoveredPin, setHoveredPin] = useState<{ compId: string; pinId: string; pin?: Pin } | null>(null);

  // Probe measurement inspection state
  const [probeData, setProbeData] = useState<{
    compId: string;
    pin: Pin;
    x: number;
    y: number;
  } | null>(null);

  // Convert client mouse coordinates to canvas virtual coordinate space
  const getCanvasCoords = useCallback(
    (clientX: number, clientY: number) => {
      if (!containerRef.current) return { x: 0, y: 0 };
      const rect = containerRef.current.getBoundingClientRect();
      const x = (clientX - rect.left - pan.x) / zoom;
      const y = (clientY - rect.top - pan.y) / zoom;
      return { x, y };
    },
    [pan, zoom]
  );

  // Handle Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.max(0.4, Math.min(2.5, zoom * zoomFactor));

    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      setPan((prev) => ({
        x: mouseX - (mouseX - prev.x) * (newZoom / zoom),
        y: mouseY - (mouseY - prev.y) * (newZoom / zoom),
      }));
      setZoom(newZoom);
    }
  };

  // Handle Mouse Down on Canvas (Pan or Deselect)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || e.altKey || (e.target === containerRef.current || (e.target as HTMLElement).tagName === 'svg')) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      onSelectComponent(null);
      onSelectWire(null);
      setDrawingWireFrom(null);
    }
  };

  // Handle Mouse Move
  const handleMouseMove = (e: React.MouseEvent) => {
    const coords = getCanvasCoords(e.clientX, e.clientY);
    setMouseCanvasPos(coords);

    if (isPanning) {
      setPan({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
    } else if (draggingCompId) {
      // Grid snap 10px
      const snappedX = Math.round((coords.x - dragOffset.x) / 10) * 10;
      const snappedY = Math.round((coords.y - dragOffset.y) / 10) * 10;
      onUpdateComponentPosition(draggingCompId, snappedX, snappedY);
    }
  };

  // Handle Mouse Up
  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggingCompId(null);
  };

  // Handle Pin Click / Wire connection
  const handlePinMouseDown = (compId: string, pin: Pin, e: React.MouseEvent) => {
    if (isProbeActive) {
      setProbeData({ compId, pin, x: e.clientX, y: e.clientY });
      return;
    }

    if (!drawingWireFrom) {
      // Start drawing wire
      setDrawingWireFrom({ compId, pin });
    } else {
      // Complete wire
      if (drawingWireFrom.compId !== compId || drawingWireFrom.pin.id !== pin.id) {
        const newWire: Wire = {
          id: `wire_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          fromCompId: drawingWireFrom.compId,
          fromPinId: drawingWireFrom.pin.id,
          toCompId: compId,
          toPinId: pin.id,
          color: currentWireColor,
        };
        onAddWire(newWire);
      }
      setDrawingWireFrom(null);
    }
  };

  // Keyboard Shortcuts (R = Rotate, Del = Delete, Ctrl+D = Duplicate)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') {
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        if (selectedCompId) onRotateComponent(selectedCompId);
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedCompId) onDeleteComponent(selectedCompId);
        if (selectedWireId) onDeleteWire(selectedWireId);
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'd' || e.key === 'D')) {
        e.preventDefault();
        if (selectedCompId) onDuplicateComponent(selectedCompId);
      } else if (e.key === 'Escape') {
        setDrawingWireFrom(null);
        onSelectComponent(null);
        onSelectWire(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCompId, selectedWireId, onRotateComponent, onDeleteComponent, onDeleteWire, onDuplicateComponent]);

  const wireColors = [
    { label: 'Red (Power 5V/3.3V)', color: '#ef4444' },
    { label: 'Black (Ground / 0V)', color: '#0f172a' },
    { label: 'Blue (I2C SDA / Analog)', color: '#3b82f6' },
    { label: 'Yellow (I2C SCL / Signal)', color: '#eab308' },
    { label: 'Green (Digital I/O)', color: '#22c55e' },
    { label: 'Orange (PWM Motor/Servo)', color: '#f97316' },
    { label: 'Purple (SPI / Data)', color: '#a855f7' },
    { label: 'White (Neutral)', color: '#e2e8f0' },
  ];

  return (
    <div
      ref={containerRef}
      id="circuit_canvas_container"
      className="relative w-full h-full bg-[#0F0F0F] overflow-hidden select-none cursor-default"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* Floating Canvas Action Bar */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-[#161616]/95 backdrop-blur-md px-3 py-1.5 rounded-md border border-gray-800 shadow-xl text-gray-200">
        {/* Wire Color Selector */}
        <div className="flex items-center gap-1.5 border-r border-gray-800 pr-3">
          <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 mr-1">WIRE:</span>
          {wireColors.map((c) => (
            <button
              key={c.color}
              title={c.label}
              onClick={() => onChangeWireColor(c.color)}
              className={`w-4 h-4 rounded-full border transition-transform ${
                currentWireColor === c.color ? 'scale-125 border-white ring-2 ring-blue-500' : 'border-gray-700 hover:scale-110'
              }`}
              style={{ backgroundColor: c.color }}
            />
          ))}
        </div>

        {/* Multimeter Probe Toggle */}
        <button
          onClick={onToggleProbe}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
            isProbeActive
              ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
              : 'bg-[#222] text-gray-300 hover:bg-[#2a2a2a] border border-gray-700'
          }`}
          title="Multimeter Voltage & Signal Probe"
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Probe {isProbeActive ? 'ON' : 'OFF'}</span>
        </button>

        {/* Selected Component Quick Controls */}
        {selectedCompId && (
          <div className="flex items-center gap-1 border-l border-gray-800 pl-2">
            <button
              onClick={() => onRotateComponent(selectedCompId)}
              className="p-1 rounded bg-[#222] hover:bg-[#2a2a2a] border border-gray-700 text-gray-300 transition-colors"
              title="Rotate Component (R)"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDuplicateComponent(selectedCompId)}
              className="p-1 rounded bg-[#222] hover:bg-[#2a2a2a] border border-gray-700 text-gray-300 transition-colors"
              title="Duplicate (Ctrl+D)"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDeleteComponent(selectedCompId)}
              className="p-1 rounded bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-red-400 transition-colors"
              title="Delete Component (Del)"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Selected Wire Delete */}
        {selectedWireId && !selectedCompId && (
          <button
            onClick={() => onDeleteWire(selectedWireId)}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-red-400 text-xs font-medium ml-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Wire
          </button>
        )}
      </div>

      {/* Floating Zoom & Fit Controls */}
      <div className="absolute bottom-6 right-6 z-20 flex items-center gap-1 bg-[#161616]/95 backdrop-blur-md p-1 rounded-md border border-gray-800 shadow-xl">
        <button
          onClick={() => setZoom((z) => Math.min(2.5, z * 1.15))}
          className="p-1.5 rounded text-gray-400 hover:text-gray-200 hover:bg-[#222] transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <span className="text-[11px] font-mono text-gray-400 px-1 min-w-10 text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom((z) => Math.max(0.4, z * 0.85))}
          className="p-1.5 rounded text-gray-400 hover:text-gray-200 hover:bg-[#222] transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => {
            setZoom(1.0);
            setPan({ x: 60, y: 40 });
          }}
          className="p-1.5 rounded text-gray-400 hover:text-gray-200 hover:bg-[#222] transition-colors"
          title="Reset View"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main SVG Infinite Grid & Canvas */}
      <svg className="w-full h-full">
        <defs>
          {/* Subtle Grid Pattern for Elegant Dark theme */}
          <pattern id="grid_dots" width={20 * zoom} height={20 * zoom} patternUnits="userSpaceOnUse">
            <circle cx={2} cy={2} r={0.8} fill="#262626" />
          </pattern>
        </defs>

        {/* Background Grid */}
        <rect width="100%" height="100%" fill="url(#grid_dots)" />

        {/* Zoomed & Panned Scene */}
        <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
          {/* 1. Render All Wires */}
          {wires.map((wire) => (
            <WireRenderer
              key={wire.id}
              wire={wire}
              components={components}
              isSelected={selectedWireId === wire.id}
              onSelect={(id, e) => {
                e.stopPropagation();
                onSelectWire(id);
                onSelectComponent(null);
              }}
              isSimulationRunning={simulationState.isRunning}
            />
          ))}

          {/* 2. Rubberband Wire while drawing */}
          {drawingWireFrom && (
            <g pointerEvents="none">
              {(() => {
                const comp = components.find((c) => c.id === drawingWireFrom.compId);
                const meta = comp ? COMPONENT_CATALOG[comp.type] : null;
                const pin = drawingWireFrom.pin;
                if (!comp || !meta) return null;

                const startX = comp.x + pin.relX;
                const startY = comp.y + pin.relY;

                return (
                  <path
                    d={`M ${startX} ${startY} Q ${(startX + mouseCanvasPos.x) / 2} ${
                      (startY + mouseCanvasPos.y) / 2 - 30
                    } ${mouseCanvasPos.x} ${mouseCanvasPos.y}`}
                    fill="none"
                    stroke={currentWireColor}
                    strokeWidth="3"
                    strokeDasharray="5 4"
                    className="animate-pulse"
                  />
                );
              })()}
            </g>
          )}

          {/* 3. Render All Electronic Components */}
          {components.map((comp) => (
            <ComponentRenderer
              key={comp.id}
              component={comp}
              isSelected={selectedCompId === comp.id}
              onSelect={(id, e) => {
                e.stopPropagation();
                onSelectComponent(id);
                onSelectWire(null);
                setDraggingCompId(id);
                const coords = getCanvasCoords(e.clientX, e.clientY);
                setDragOffset({
                  x: coords.x - comp.x,
                  y: coords.y - comp.y,
                });
              }}
              onPinMouseDown={handlePinMouseDown}
              onPinHover={(cId, pin) => {
                setHoveredPin(pin ? { compId: cId, pinId: pin.id, pin } : null);
              }}
              hoveredPin={hoveredPin}
              ledBrightness={simulationState.ledBrightnesses[comp.id] ?? 0}
              rgbColor={simulationState.rgbColors[comp.id]}
              servoAngle={simulationState.servoAngles[comp.id]}
              relayEnergized={simulationState.relayStates[comp.id]}
              oledLines={simulationState.oledBuffer?.lines}
              isSimulationRunning={simulationState.isRunning}
              onUpdateProperties={onUpdateComponentProperty}
            />
          ))}
        </g>
      </svg>

      {/* Multimeter Floating Probe Inspector Popover */}
      {isProbeActive && hoveredPin?.pin && (
        <div
          className="absolute z-30 pointer-events-none bg-[#161616]/95 backdrop-blur-md p-3 rounded-md border border-amber-500/50 shadow-2xl text-xs space-y-1 text-gray-200 min-w-44"
          style={{
            left: 20,
            bottom: 20,
          }}
        >
          <div className="flex items-center justify-between font-bold text-amber-400 border-b border-gray-800 pb-1">
            <span>PROBE PIN</span>
            <span className="font-mono">{hoveredPin.pin.label || hoveredPin.pin.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Voltage:</span>
            <span className="font-mono font-bold text-green-400">
              {(hoveredPin.pin.state?.voltage ?? 0).toFixed(2)} V
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Logic State:</span>
            <span className="font-mono font-bold text-blue-400">
              {hoveredPin.pin.state?.logicLevel === 1 ? 'HIGH (1)' : 'LOW (0)'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Mode:</span>
            <span className="font-mono text-gray-300">{hoveredPin.pin.state?.mode || 'INPUT'}</span>
          </div>
        </div>
      )}
    </div>
  );
};
