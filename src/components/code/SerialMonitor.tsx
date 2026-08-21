import React, { useState, useRef, useEffect } from 'react';
import { SerialLogItem } from '../../types/circuit';
import { Trash2, Send, Clock, Play } from 'lucide-react';

interface SerialMonitorProps {
  logs: SerialLogItem[];
  onClear: () => void;
  onSend: (cmd: string) => void;
  isSimulationRunning: boolean;
}

export const SerialMonitor: React.FC<SerialMonitorProps> = ({
  logs,
  onClear,
  onSend,
  isSimulationRunning,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [baudRate, setBaudRate] = useState('9600');
  const [showTimestamp, setShowTimestamp] = useState(true);
  const [autoScroll, setAutoScroll] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    onSend(inputVal);
    setInputVal('');
  };

  return (
    <div className="flex flex-col w-full h-full bg-[#0F0F0F] text-gray-200">
      {/* Serial Header Controls */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#161616] border-b border-gray-800 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-gray-400 font-medium">Baud:</span>
            <select
              value={baudRate}
              onChange={(e) => setBaudRate(e.target.value)}
              className="bg-[#0F0F0F] border border-gray-700 text-gray-200 rounded px-2 py-0.5"
            >
              <option value="9600">9600 baud</option>
              <option value="115200">115200 baud</option>
              <option value="57600">57600 baud</option>
              <option value="38400">38400 baud</option>
            </select>
          </div>

          <label className="flex items-center gap-1 text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={showTimestamp}
              onChange={(e) => setShowTimestamp(e.target.checked)}
              className="rounded bg-[#222] border-gray-700"
            />
            <span>Timestamps</span>
          </label>

          <label className="flex items-center gap-1 text-gray-400 cursor-pointer">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="rounded bg-[#222] border-gray-700"
            />
            <span>Auto-scroll</span>
          </label>
        </div>

        <button
          onClick={onClear}
          className="flex items-center gap-1 text-gray-400 hover:text-red-400 px-2 py-1 rounded transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear Output</span>
        </button>
      </div>

      {/* Terminal Log Area */}
      <div ref={scrollRef} className="flex-1 p-4 font-mono text-xs overflow-y-auto space-y-1 select-text">
        {!isSimulationRunning && logs.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-gray-600">
            <Play className="w-8 h-8 mb-2 opacity-40" />
            <p>Start the simulation to receive virtual MCU serial data.</p>
          </div>
        )}

        {logs.map((log) => (
          <div key={log.id} className="flex items-start gap-2 leading-5">
            {showTimestamp && (
              <span className="text-gray-500 select-none text-[11px] min-w-16">
                +{(log.timestamp / 1000).toFixed(2)}s
              </span>
            )}
            <span
              className={
                log.type === 'tx'
                  ? 'text-amber-400 font-bold'
                  : log.type === 'system'
                  ? 'text-blue-400'
                  : 'text-green-400'
              }
            >
              {log.type === 'tx' ? '>> ' : ''}
              {log.text}
            </span>
          </div>
        ))}
      </div>

      {/* Input / Command Sender */}
      <form onSubmit={handleSend} className="flex items-center gap-2 p-3 bg-[#161616] border-t border-gray-800">
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Send command to Virtual MCU Serial..."
          className="flex-1 px-3 py-1.5 bg-[#0F0F0F] border border-gray-700 rounded text-xs font-mono text-gray-200 focus:outline-none focus:border-blue-500"
        />
        <button
          type="submit"
          className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-semibold shadow-md transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
};
