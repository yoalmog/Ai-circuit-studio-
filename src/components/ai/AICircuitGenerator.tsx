import React, { useState } from 'react';
import { CircuitComponent, Wire, CircuitGenerationResult } from '../../types/circuit';
import { Sparkles, Wand2, Loader2, ArrowRight, CheckCircle2, AlertCircle, Lightbulb } from 'lucide-react';

interface AICircuitGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyGeneratedCircuit: (circuit: CircuitGenerationResult) => void;
}

export const AICircuitGenerator: React.FC<AICircuitGeneratorProps> = ({
  isOpen,
  onClose,
  onApplyGeneratedCircuit,
}) => {
  const [prompt, setPrompt] = useState('');
  const [targetMcu, setTargetMcu] = useState<'arduino-uno' | 'esp32' | 'pico' | 'attiny85'>('arduino-uno');
  const [powerSource, setPowerSource] = useState<'5v' | '3.3v' | '9v-battery'>('5v');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedResult, setGeneratedResult] = useState<CircuitGenerationResult | null>(null);

  if (!isOpen) return null;

  const samplePrompts = [
    {
      title: 'Smart Plant Soil Waterer',
      prompt: 'ESP32 automated plant monitor with analog soil moisture sensor, 5V water pump relay, and SSD1306 OLED moisture display',
      mcu: 'esp32' as const,
    },
    {
      title: 'Ultrasonic Distance Radar with Buzzer',
      prompt: 'Arduino Uno parking radar using HC-SR04 sonar sensor, active piezo alert buzzer, and 3 LED distance indicator lights (Green, Yellow, Red)',
      mcu: 'arduino-uno' as const,
    },
    {
      title: 'RGB Ambient Mood Lamp',
      prompt: 'Arduino Uno rotary mood lamp with 10k potentiometer controlling smooth hue transition across RGB LED with 220 ohm resistors',
      mcu: 'arduino-uno' as const,
    },
    {
      title: 'Security Alarm with PIR & Sound',
      prompt: 'ESP32 home intruder alert using PIR motion sensor, loud piezo alarm buzzer, and red alert beacon LED',
      mcu: 'esp32' as const,
    },
  ];

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setError(null);
    setGeneratedResult(null);

    try {
      const res = await fetch('/api/circuit/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, targetMcu, powerSource }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to synthesize circuit');
      }

      setGeneratedResult(data);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during synthesis.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (generatedResult) {
      onApplyGeneratedCircuit(generatedResult);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="flex flex-col w-full max-w-4xl max-h-[90vh] bg-[#161616] rounded-lg border border-gray-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#1e1e1e] border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded bg-blue-600/10 text-blue-400 border border-blue-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                Generate Circuit from Idea
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#222] text-blue-400 font-semibold border border-gray-700">
                  Gemini Synthesis
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Describe any electronic prototype in natural language to synthesize components, wiring netlist, and firmware
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded text-gray-400 hover:text-gray-200 hover:bg-[#222] text-xs font-medium"
          >
            Cancel
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#0F0F0F]">
          {!generatedResult ? (
            <>
              {/* Target MCU & Power Selection */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5 text-[11px] uppercase tracking-wider">
                    Target Microcontroller
                  </label>
                  <select
                    value={targetMcu}
                    onChange={(e) => setTargetMcu(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#161616] border border-gray-700 rounded text-xs text-gray-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="arduino-uno">Arduino Uno R3 (ATmega328P)</option>
                    <option value="esp32">ESP32 DevKit V1 (Wi-Fi + BLE)</option>
                    <option value="pico">Raspberry Pi Pico (RP2040)</option>
                    <option value="attiny85">ATtiny85 Micro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5 text-[11px] uppercase tracking-wider">
                    Power Source
                  </label>
                  <select
                    value={powerSource}
                    onChange={(e) => setPowerSource(e.target.value as any)}
                    className="w-full px-3 py-2 bg-[#161616] border border-gray-700 rounded text-xs text-gray-200 focus:outline-none focus:border-blue-500"
                  >
                    <option value="5v">5V USB / VCC Supply</option>
                    <option value="3.3v">3.3V Low-Power Rail</option>
                    <option value="9v-battery">9V Battery + Regulator</option>
                  </select>
                </div>
              </div>

              {/* Natural Language Prompt Box */}
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1.5 text-[11px] uppercase tracking-wider">
                  Describe Your Circuit Idea
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Build an ESP32 IoT environmental monitor with DHT22 temperature sensor and SSD1306 OLED display, with a warning buzzer if temperature exceeds 30°C..."
                  rows={4}
                  className="w-full p-4 bg-[#161616] border border-gray-700 rounded text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
                />
              </div>

              {/* Sample Prompts */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 mb-2">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-[11px] uppercase tracking-wider">Or try a featured circuit concept:</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {samplePrompts.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setPrompt(s.prompt);
                        setTargetMcu(s.mcu);
                      }}
                      className="text-left p-3 rounded bg-[#161616] hover:bg-[#1e1e1e] border border-gray-800 hover:border-blue-500/50 transition-colors group"
                    >
                      <div className="text-xs font-bold text-gray-200 group-hover:text-blue-400 mb-0.5">
                        {s.title}
                      </div>
                      <div className="text-[11px] text-gray-400 line-clamp-2">{s.prompt}</div>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 p-3 rounded bg-red-950/40 border border-red-800/80 text-xs text-red-200">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Synthesis Error</div>
                    <div>{error}</div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Result Preview Screen */
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="p-4 rounded bg-[#1e1e1e] border border-green-500/30">
                <div className="flex items-center gap-2 text-green-400 text-sm font-bold mb-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Circuit Synthesized: {generatedResult.name}</span>
                </div>
                <p className="text-xs text-gray-300">{generatedResult.description}</p>
              </div>

              {/* Stats & Pin assignments */}
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="bg-[#161616] p-3 rounded border border-gray-800">
                  <div className="text-gray-400 text-[11px] uppercase">Components Placed</div>
                  <div className="text-lg font-bold text-gray-100">
                    {generatedResult.components.length} parts
                  </div>
                </div>
                <div className="bg-[#161616] p-3 rounded border border-gray-800">
                  <div className="text-gray-400 text-[11px] uppercase">Net Connections</div>
                  <div className="text-lg font-bold text-blue-400">{generatedResult.wires.length} wires</div>
                </div>
                <div className="bg-[#161616] p-3 rounded border border-gray-800">
                  <div className="text-gray-400 text-[11px] uppercase">Firmware Generated</div>
                  <div className="text-lg font-bold text-green-400">Ready to simulate</div>
                </div>
              </div>

              {/* Components preview */}
              <div>
                <div className="text-xs font-bold text-gray-300 mb-2 uppercase text-[11px] tracking-wider">Components In Netlist:</div>
                <div className="flex flex-wrap gap-2">
                  {generatedResult.components.map((c) => (
                    <span
                      key={c.id}
                      className="px-2.5 py-1 rounded bg-[#161616] text-gray-200 text-xs font-mono border border-gray-800"
                    >
                      {c.label || c.type}
                    </span>
                  ))}
                </div>
              </div>

              {/* Code snippet preview */}
              <div>
                <div className="text-xs font-bold text-gray-300 mb-2 uppercase text-[11px] tracking-wider">Generated MCU Code:</div>
                <pre className="p-3 bg-[#161616] border border-gray-800 rounded text-xs font-mono text-gray-300 max-h-48 overflow-y-auto leading-5">
                  {generatedResult.code}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#161616] border-t border-gray-800">
          {!generatedResult ? (
            <>
              <div className="text-xs text-gray-400">
                Powered by Gemini Multimodal Circuit Engineering
              </div>
              <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt.trim()}
                className="flex items-center gap-2 px-5 py-2.5 rounded bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold shadow-md transition-all"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Synthesizing Circuit & Code...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Generate Circuit</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setGeneratedResult(null)}
                className="px-4 py-2 rounded text-gray-400 hover:text-gray-200 text-xs font-semibold hover:bg-[#222]"
              >
                ← Back to Edit Prompt
              </button>
              <button
                onClick={handleApply}
                className="flex items-center gap-2 px-5 py-2.5 rounded bg-green-600 hover:bg-green-500 text-white text-xs font-bold shadow-md transition-all"
              >
                <span>Load onto Canvas & Simulate</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
