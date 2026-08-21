import React, { useState } from 'react';
import { CircuitComponent, Wire, LayoutOptimizationResult } from '../../types/circuit';
import { LayoutGrid, Sparkles, Loader2, CheckCircle2, ArrowRight, Radio, Shield, Gauge } from 'lucide-react';

interface AILayoutOptimizerProps {
  isOpen: boolean;
  onClose: () => void;
  components: CircuitComponent[];
  wires: Wire[];
  onApplyOptimization: (updatedComponents: CircuitComponent[]) => void;
}

export const AILayoutOptimizer: React.FC<AILayoutOptimizerProps> = ({
  isOpen,
  onClose,
  components,
  wires,
  onApplyOptimization,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<LayoutOptimizationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleOptimize = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/circuit/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ components, wires }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Optimization failed');
      }
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Error running layout optimization');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (result) {
      onApplyOptimization(result.optimizedComponents);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="flex flex-col w-full max-w-4xl max-h-[90vh] bg-[#161616] rounded-lg border border-gray-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#1e1e1e] border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                AI Layout & Signal Integrity Optimizer
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#222] text-teal-400 font-semibold border border-gray-700">
                  Routing AI Engine
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Minimizes wire crossings, groups related nets, optimizes power distribution, and reduces electromagnetic noise
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded text-gray-400 hover:text-gray-200 hover:bg-[#222] text-xs font-medium"
          >
            Close
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#0F0F0F]">
          {!result && !isLoading && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="grid grid-cols-3 gap-4 w-full max-w-2xl mb-8">
                <div className="p-4 bg-[#161616] border border-gray-800 rounded space-y-1">
                  <Gauge className="w-6 h-6 text-teal-400 mx-auto mb-2" />
                  <div className="font-bold text-xs text-gray-200 uppercase text-[11px]">Placement Efficiency</div>
                  <div className="text-[11px] text-gray-400">
                    Arranges components logically along signal flow pathways
                  </div>
                </div>
                <div className="p-4 bg-[#161616] border border-gray-800 rounded space-y-1">
                  <Radio className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                  <div className="font-bold text-xs text-gray-200 uppercase text-[11px]">Signal Integrity</div>
                  <div className="text-[11px] text-gray-400">
                    Isolates noisy PWM lines from sensitive analog sensors
                  </div>
                </div>
                <div className="p-4 bg-[#161616] border border-gray-800 rounded space-y-1">
                  <Shield className="w-6 h-6 text-green-400 mx-auto mb-2" />
                  <div className="font-bold text-xs text-gray-200 uppercase text-[11px]">Zero Tangled Wires</div>
                  <div className="text-[11px] text-gray-400">
                    Minimizes trace overlap and crossing capacitance
                  </div>
                </div>
              </div>

              <button
                onClick={handleOptimize}
                className="flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-500 text-white rounded text-xs font-bold shadow-md transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Optimize Circuit Placement & Routing</span>
              </button>
            </div>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16 space-y-3">
              <Loader2 className="w-8 h-8 text-teal-400 animate-spin" />
              <div className="text-xs font-semibold text-gray-300">
                Simulating topological annealing and shortest-path wire routing...
              </div>
            </div>
          )}

          {result && !isLoading && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Score / Metrics Comparison */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-[#161616] border border-gray-800 rounded text-center">
                  <div className="text-gray-400 text-xs mb-1 text-[11px] uppercase">Wire Crossing Reduction</div>
                  <div className="text-2xl font-black text-green-400">
                    {result.metrics.wireCrossingsReduction}
                  </div>
                </div>
                <div className="p-4 bg-[#161616] border border-gray-800 rounded text-center">
                  <div className="text-gray-400 text-xs mb-1 text-[11px] uppercase">Signal Noise Margin</div>
                  <div className="text-2xl font-black text-blue-400">
                    {result.metrics.noiseReduction}
                  </div>
                </div>
                <div className="p-4 bg-[#161616] border border-gray-800 rounded text-center">
                  <div className="text-gray-400 text-xs mb-1 text-[11px] uppercase">Routing Compactness</div>
                  <div className="text-2xl font-black text-teal-400">
                    {result.metrics.areaUtilization}
                  </div>
                </div>
              </div>

              {/* AI Explanation of Changes */}
              <div className="p-4 bg-[#161616] border border-gray-800 rounded space-y-2 text-xs">
                <div className="font-bold text-gray-200 text-[11px] uppercase">Optimization Summary:</div>
                <p className="text-gray-300 leading-relaxed">{result.explanation}</p>
              </div>

              {/* Signal Integrity Rules Checklist */}
              {result.signalIntegrityNotes && result.signalIntegrityNotes.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Signal Integrity Enhancements
                  </div>
                  <div className="space-y-2">
                    {result.signalIntegrityNotes.map((note, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2 p-3 bg-[#161616] border border-gray-800 rounded text-xs text-gray-300"
                      >
                        <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                        <span>{note}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="p-3 rounded bg-red-950/40 border border-red-800 text-xs text-red-200">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#161616] border-t border-gray-800">
          <div className="text-xs text-gray-400">
            Automated force-directed layout optimization engine
          </div>
          {result && (
            <button
              onClick={handleApply}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-500 text-white rounded text-xs font-bold shadow-md transition-all"
            >
              <span>Apply Optimized Layout to Canvas</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
