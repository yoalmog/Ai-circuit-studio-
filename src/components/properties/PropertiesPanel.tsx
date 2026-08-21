import React from 'react';
import { CircuitComponent, Pin } from '../../types/circuit';
import { COMPONENT_CATALOG } from '../catalog/componentDefinitions';
import { Sliders, X, Trash2, RotateCw, Copy, Activity } from 'lucide-react';

interface PropertiesPanelProps {
  selectedComponent: CircuitComponent | null;
  onClose: () => void;
  onUpdateProperties: (id: string, props: Record<string, any>) => void;
  onUpdateLabel: (id: string, label: string) => void;
  onRotate: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  isSimulationRunning: boolean;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedComponent,
  onClose,
  onUpdateProperties,
  onUpdateLabel,
  onRotate,
  onDuplicate,
  onDelete,
  isSimulationRunning,
}) => {
  if (!selectedComponent) return null;

  const meta = COMPONENT_CATALOG[selectedComponent.type] || COMPONENT_CATALOG['arduino-uno'];
  const pins = selectedComponent.pins.length > 0 ? selectedComponent.pins : meta.pins;
  const props = selectedComponent.properties || {};

  return (
    <div className="w-80 bg-[#161616] border-l border-gray-800 flex flex-col h-full select-none z-20 text-xs text-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-blue-400" />
          <span className="font-bold text-gray-100 uppercase tracking-wide text-[11px]">INSPECTOR</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded text-gray-400 hover:text-gray-200 hover:bg-[#222] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Name / Label */}
        <div>
          <label className="block text-gray-400 font-semibold mb-1 text-[11px] uppercase tracking-wider">Component Label</label>
          <input
            type="text"
            value={selectedComponent.label || ''}
            onChange={(e) => onUpdateLabel(selectedComponent.id, e.target.value)}
            className="w-full px-3 py-1.5 bg-[#0F0F0F] border border-gray-700 rounded text-gray-200 font-semibold focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Type & Category Info */}
        <div className="p-3 bg-[#1e1e1e] rounded-md border border-gray-800 space-y-1.5">
          <div className="flex justify-between">
            <span className="text-gray-500">Part Type:</span>
            <span className="font-mono text-gray-300 font-semibold">{meta.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Category:</span>
            <span className="text-gray-300">{meta.category}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Rotation:</span>
            <span className="text-gray-300">{selectedComponent.rotation || 0}°</span>
          </div>
        </div>

        {/* Custom Dynamic Component Parameters */}
        {selectedComponent.type === 'resistor' && (
          <div className="space-y-3 p-3 bg-[#1e1e1e] rounded-md border border-gray-800">
            <label className="block text-gray-300 font-bold">Resistance Value (Ω)</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={props.resistance || 220}
                onChange={(e) =>
                  onUpdateProperties(selectedComponent.id, {
                    resistance: Number(e.target.value),
                    value: String(e.target.value),
                  })
                }
                className="w-full px-3 py-1.5 bg-[#0F0F0F] border border-gray-700 rounded text-gray-200 font-mono focus:outline-none focus:border-blue-500"
              />
              <span className="flex items-center text-gray-400 font-bold">Ω</span>
            </div>
            {/* Common resistor presets */}
            <div className="flex flex-wrap gap-1.5">
              {[220, 330, 1000, 4700, 10000, 100000].map((val) => (
                <button
                  key={val}
                  onClick={() =>
                    onUpdateProperties(selectedComponent.id, {
                      resistance: val,
                      value: String(val),
                    })
                  }
                  className={`px-2 py-1 rounded text-[10px] font-mono border transition-colors ${
                    props.resistance === val
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-[#222] border-gray-700/80 text-gray-300 hover:bg-[#282828]'
                  }`}
                >
                  {val >= 1000 ? `${val / 1000}kΩ` : `${val}Ω`}
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedComponent.type === 'led' && (
          <div className="space-y-2 p-3 bg-[#1e1e1e] rounded-md border border-gray-800">
            <label className="block text-gray-300 font-bold">LED Color</label>
            <div className="grid grid-cols-3 gap-1.5">
              {['red', 'green', 'blue', 'yellow', 'orange', 'white'].map((c) => (
                <button
                  key={c}
                  onClick={() => onUpdateProperties(selectedComponent.id, { color: c })}
                  className={`py-1.5 rounded font-semibold text-center capitalize border transition-all text-[11px] ${
                    (props.color || 'red') === c
                      ? 'border-blue-500 bg-blue-600/20 text-blue-400 ring-1 ring-blue-500'
                      : 'border-gray-700 bg-[#222] text-gray-400 hover:bg-[#282828]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedComponent.type === 'ultrasonic' && (
          <div className="space-y-3 p-3 bg-[#1e1e1e] rounded-md border border-gray-800">
            <div className="flex justify-between items-center">
              <label className="text-gray-300 font-bold">Obstacle Distance (cm)</label>
              <span className="font-mono text-blue-400 font-bold text-sm">
                {props.distanceCm ?? 30} cm
              </span>
            </div>
            <input
              type="range"
              min="2"
              max="200"
              value={props.distanceCm ?? 30}
              onChange={(e) =>
                onUpdateProperties(selectedComponent.id, { distanceCm: Number(e.target.value) })
              }
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>
        )}

        {selectedComponent.type === 'potentiometer' && (
          <div className="space-y-3 p-3 bg-[#1e1e1e] rounded-md border border-gray-800">
            <div className="flex justify-between items-center">
              <label className="text-gray-300 font-bold">Wiper Position (%)</label>
              <span className="font-mono text-blue-400 font-bold text-sm">
                {props.valuePct ?? 50}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={props.valuePct ?? 50}
              onChange={(e) =>
                onUpdateProperties(selectedComponent.id, { valuePct: Number(e.target.value) })
              }
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>
        )}

        {selectedComponent.type === 'servo' && (
          <div className="space-y-3 p-3 bg-[#1e1e1e] rounded-md border border-gray-800">
            <div className="flex justify-between items-center">
              <label className="text-gray-300 font-bold">Manual Angle Target</label>
              <span className="font-mono text-blue-400 font-bold text-sm">
                {Math.round(props.angleDeg ?? 90)}°
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="180"
              value={props.angleDeg ?? 90}
              onChange={(e) =>
                onUpdateProperties(selectedComponent.id, { angleDeg: Number(e.target.value) })
              }
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>
        )}

        {selectedComponent.type === 'dht22' && (
          <div className="space-y-3 p-3 bg-[#1e1e1e] rounded-md border border-gray-800">
            <label className="text-gray-300 font-bold">Environmental Sensor Values</label>
            <div>
              <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                <span>Temperature (°C):</span>
                <span className="font-mono text-blue-400 font-bold">
                  {props.temperatureC ?? 24}°C
                </span>
              </div>
              <input
                type="range"
                min="-20"
                max="60"
                value={props.temperatureC ?? 24}
                onChange={(e) =>
                  onUpdateProperties(selectedComponent.id, {
                    temperatureC: Number(e.target.value),
                  })
                }
                className="w-full accent-blue-500 cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                <span>Humidity (%):</span>
                <span className="font-mono text-teal-400 font-bold">
                  {props.humidityPct ?? 50}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={props.humidityPct ?? 50}
                onChange={(e) =>
                  onUpdateProperties(selectedComponent.id, {
                    humidityPct: Number(e.target.value),
                  })
                }
                className="w-full accent-teal-500 cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* Pin Terminal Status List */}
        <div>
          <div className="font-bold text-gray-300 mb-2 flex items-center justify-between text-[11px] uppercase tracking-wider">
            <span>Terminal Pin Status</span>
            <span className="text-[10px] text-gray-500 font-mono">{pins.length} Pins</span>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {pins.map((pin) => (
              <div
                key={pin.id}
                className="flex items-center justify-between p-2 bg-[#0F0F0F] rounded border border-gray-800 font-mono text-[11px]"
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      pin.type === 'power'
                        ? 'bg-red-500'
                        : pin.type === 'ground'
                        ? 'bg-gray-400'
                        : 'bg-amber-400'
                    }`}
                  />
                  <span className="text-gray-200">{pin.label || pin.name}</span>
                </div>
                <div className="text-gray-400">
                  <span className="text-green-400 font-bold">
                    {(pin.state?.voltage ?? 0).toFixed(1)}V
                  </span>
                  {pin.state?.logicLevel !== undefined && (
                    <span className="ml-1 text-[10px] text-blue-400">
                      [{pin.state.logicLevel === 1 ? 'H' : 'L'}]
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-3 bg-[#0F0F0F] border-t border-gray-800 flex items-center justify-between gap-2">
        <button
          onClick={() => onRotate(selectedComponent.id)}
          className="flex-1 flex items-center justify-center gap-1 py-2 rounded bg-[#222] hover:bg-[#282828] border border-gray-700 text-gray-200 font-semibold"
          title="Rotate (R)"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Rotate</span>
        </button>
        <button
          onClick={() => onDuplicate(selectedComponent.id)}
          className="flex-1 flex items-center justify-center gap-1 py-2 rounded bg-[#222] hover:bg-[#282828] border border-gray-700 text-gray-200 font-semibold"
          title="Duplicate (Ctrl+D)"
        >
          <Copy className="w-3.5 h-3.5" />
          <span>Duplicate</span>
        </button>
        <button
          onClick={() => onDelete(selectedComponent.id)}
          className="p-2 rounded bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30"
          title="Delete Component"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
