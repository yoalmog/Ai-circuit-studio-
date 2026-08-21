import React, { useState } from 'react';
import { Play, Square, Terminal, LineChart, Code2, Copy, Check, Download, RotateCcw } from 'lucide-react';
import { SerialLogItem, SerialPlotPoint } from '../../types/circuit';
import { SerialMonitor } from './SerialMonitor';
import { SerialPlotter } from './SerialPlotter';

interface CodeEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  code: string;
  onChangeCode: (code: string) => void;
  targetMcu: string;
  onChangeTargetMcu: (mcu: any) => void;
  isSimulationRunning: boolean;
  onToggleSimulation: () => void;
  serialLogs: SerialLogItem[];
  serialPlotData: SerialPlotPoint[];
  onClearSerial: () => void;
  onSendSerial: (cmd: string) => void;
}

export const CodeEditorModal: React.FC<CodeEditorModalProps> = ({
  isOpen,
  onClose,
  code,
  onChangeCode,
  targetMcu,
  onChangeTargetMcu,
  isSimulationRunning,
  onToggleSimulation,
  serialLogs,
  serialPlotData,
  onClearSerial,
  onSendSerial,
}) => {
  const [activeTab, setActiveTab] = useState<'code' | 'serial' | 'plotter'>('code');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadIno = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tinkered_${targetMcu}_sketch.ino`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const codeLines = code.split('\n');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="flex flex-col w-full max-w-5xl h-[85vh] bg-[#161616] rounded-lg border border-gray-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#1e1e1e] border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded bg-blue-600/10 text-blue-400 border border-blue-500/20">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                Virtual Microcontroller IDE
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#222] text-blue-400 font-mono border border-gray-700">
                  {targetMcu === 'esp32' ? 'ESP32 C++' : 'Arduino C++ (ATmega328P)'}
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Live simulation interprets pin states, PWM, Serial logs & I2C sensors
              </p>
            </div>
          </div>

          {/* Controls & MCU Selector */}
          <div className="flex items-center gap-2">
            <select
              value={targetMcu}
              onChange={(e) => onChangeTargetMcu(e.target.value)}
              className="bg-[#0F0F0F] border border-gray-700 text-xs font-semibold text-gray-200 rounded px-3 py-1.5 focus:outline-none focus:border-blue-500"
            >
              <option value="arduino-uno">Arduino Uno R3</option>
              <option value="esp32">ESP32 Dev Module</option>
              <option value="pico">Raspberry Pi Pico</option>
              <option value="attiny85">ATtiny85</option>
            </select>

            <button
              onClick={onToggleSimulation}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded text-xs font-bold transition-all shadow-md ${
                isSimulationRunning
                  ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/20'
                  : 'bg-green-600 hover:bg-green-700 text-white shadow-green-600/20'
              }`}
            >
              {isSimulationRunning ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isSimulationRunning ? 'Stop Simulation' : 'Start & Test'}</span>
            </button>

            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded text-gray-400 hover:text-gray-200 hover:bg-[#222] text-xs font-medium ml-2"
            >
              Close
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between px-5 bg-[#0F0F0F] border-b border-gray-800 text-xs">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1.5 py-2.5 px-3 font-semibold border-b-2 transition-colors ${
                activeTab === 'code'
                  ? 'border-blue-500 text-blue-400 bg-[#1e1e1e]/60'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>firmware.ino</span>
            </button>
            <button
              onClick={() => setActiveTab('serial')}
              className={`flex items-center gap-1.5 py-2.5 px-3 font-semibold border-b-2 transition-colors ${
                activeTab === 'serial'
                  ? 'border-blue-500 text-blue-400 bg-[#1e1e1e]/60'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>Serial Monitor</span>
              {serialLogs.length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-[#222] rounded-full text-[10px] text-gray-300">
                  {serialLogs.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('plotter')}
              className={`flex items-center gap-1.5 py-2.5 px-3 font-semibold border-b-2 transition-colors ${
                activeTab === 'plotter'
                  ? 'border-blue-500 text-blue-400 bg-[#1e1e1e]/60'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <LineChart className="w-3.5 h-3.5" />
              <span>Serial Plotter</span>
            </button>
          </div>

          {/* Quick Toolbar */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-gray-400 hover:text-gray-200 px-2 py-1 rounded hover:bg-[#222]"
              title="Copy Code"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
            <button
              onClick={handleDownloadIno}
              className="flex items-center gap-1 text-gray-400 hover:text-gray-200 px-2 py-1 rounded hover:bg-[#222]"
              title="Download .ino file"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .ino</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-hidden relative">
          {activeTab === 'code' && (
            <div className="flex w-full h-full bg-[#0F0F0F] font-mono text-sm">
              {/* Line Numbers */}
              <div className="w-12 py-4 select-none bg-[#161616] border-r border-gray-800 text-right pr-3 text-gray-600 font-mono text-xs">
                {codeLines.map((_, i) => (
                  <div key={i} className="leading-6">
                    {i + 1}
                  </div>
                ))}
              </div>

              {/* Code Textarea Editor */}
              <textarea
                value={code}
                onChange={(e) => onChangeCode(e.target.value)}
                spellCheck={false}
                className="flex-1 w-full h-full p-4 bg-transparent text-gray-200 font-mono text-sm leading-6 resize-none focus:outline-none selection:bg-blue-500/30"
                placeholder="// Write your Arduino C++ code here..."
              />
            </div>
          )}

          {activeTab === 'serial' && (
            <SerialMonitor
              logs={serialLogs}
              onClear={onClearSerial}
              onSend={onSendSerial}
              isSimulationRunning={isSimulationRunning}
            />
          )}

          {activeTab === 'plotter' && (
            <SerialPlotter data={serialPlotData} isSimulationRunning={isSimulationRunning} />
          )}
        </div>
      </div>
    </div>
  );
};
