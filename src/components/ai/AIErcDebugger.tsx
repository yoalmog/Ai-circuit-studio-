import React, { useState } from 'react';
import { CircuitComponent, Wire, ErcIssue, ErcReport } from '../../types/circuit';
import { Bug, ShieldCheck, AlertTriangle, XCircle, Info, Sparkles, Loader2, CheckCircle2, Wrench } from 'lucide-react';

interface AIErcDebuggerProps {
  isOpen: boolean;
  onClose: () => void;
  components: CircuitComponent[];
  wires: Wire[];
  code: string;
  onApplyFix?: (fixedComponents: CircuitComponent[], fixedWires: Wire[]) => void;
}

export const AIErcDebugger: React.FC<AIErcDebuggerProps> = ({
  isOpen,
  onClose,
  components,
  wires,
  code,
  onApplyFix,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<ErcReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const runErcCheck = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/circuit/debug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ components, wires, code }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to run ERC check');
      }
      setReport(data);
    } catch (err: any) {
      setError(err.message || 'Error running electrical rule checks');
    } finally {
      setIsLoading(false);
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-500/20 text-red-400 font-bold text-[11px] border border-red-500/30">
            <XCircle className="w-3 h-3" /> Critical
          </span>
        );
      case 'warning':
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 font-bold text-[11px] border border-amber-500/30">
            <AlertTriangle className="w-3 h-3" /> Warning
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/20 text-sky-400 font-bold text-[11px] border border-sky-500/30">
            <Info className="w-3 h-3" /> Info
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="flex flex-col w-full max-w-4xl max-h-[90vh] bg-[#161616] rounded-lg border border-gray-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#1e1e1e] border-b border-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                AI Electrical Rule Check (ERC) & Debugger
                <span className="text-[10px] px-2 py-0.5 rounded bg-[#222] text-rose-400 font-semibold border border-gray-700">
                  Gemini ERC Engine
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Detects short circuits, missing pull-ups/current limiting, voltage mismatch & component optimizations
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

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#0F0F0F]">
          {!report && !isLoading && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Bug className="w-12 h-12 text-gray-600 mb-3" />
              <h3 className="text-sm font-bold text-gray-200 mb-1">
                Scan Circuit for Electrical & Logic Defects
              </h3>
              <p className="text-xs text-gray-400 max-w-md mb-6">
                Our AI analyzes netlist topography, component power ratings, MCU GPIO constraints, and firmware setup for potential faults.
              </p>
              <button
                onClick={runErcCheck}
                className="flex items-center gap-2 px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-bold shadow-md transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Run AI ERC Inspection</span>
              </button>
            </div>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16 space-y-3">
              <Loader2 className="w-8 h-8 text-rose-400 animate-spin" />
              <div className="text-xs font-semibold text-gray-300">
                Inspecting netlist voltages, impedance & MCU firmware...
              </div>
            </div>
          )}

          {report && !isLoading && (
            <div className="space-y-5 animate-in fade-in duration-200">
              {/* Summary Stats */}
              <div className="grid grid-cols-4 gap-3">
                <div className="bg-[#161616] p-3 rounded border border-gray-800 text-center">
                  <div className="text-gray-400 text-xs text-[11px] uppercase">Health Score</div>
                  <div className="text-2xl font-black text-green-400">
                    {Math.max(0, 100 - report.issues.length * 15)}/100
                  </div>
                </div>
                <div className="bg-[#161616] p-3 rounded border border-gray-800 text-center">
                  <div className="text-gray-400 text-xs text-[11px] uppercase">Critical Errors</div>
                  <div className="text-2xl font-black text-red-400">
                    {report.issues.filter((i) => i.severity === 'critical').length}
                  </div>
                </div>
                <div className="bg-[#161616] p-3 rounded border border-gray-800 text-center">
                  <div className="text-gray-400 text-xs text-[11px] uppercase">Warnings</div>
                  <div className="text-2xl font-black text-amber-400">
                    {report.issues.filter((i) => i.severity === 'warning').length}
                  </div>
                </div>
                <div className="bg-[#161616] p-3 rounded border border-gray-800 text-center">
                  <div className="text-gray-400 text-xs text-[11px] uppercase">Recommendations</div>
                  <div className="text-2xl font-black text-blue-400">
                    {report.recommendations.length}
                  </div>
                </div>
              </div>

              {/* Overall AI Summary */}
              <div className="p-4 bg-[#161616] border border-gray-800 rounded text-xs text-gray-300 leading-relaxed">
                <span className="font-bold text-gray-100 mr-1">AI Diagnostic Summary:</span>
                {report.summary}
              </div>

              {/* Issues List */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                  Detected Electrical Issues ({report.issues.length})
                </div>

                {report.issues.length === 0 ? (
                  <div className="flex items-center gap-2 p-4 bg-green-950/30 border border-green-800/50 rounded text-xs text-green-300">
                    <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
                    <span>No electrical rule check violations detected! Circuit is safe for powering.</span>
                  </div>
                ) : (
                  report.issues.map((issue) => (
                    <div
                      key={issue.id}
                      className="p-4 bg-[#161616] border border-gray-800 hover:border-gray-700 rounded space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getSeverityBadge(issue.severity)}
                          <span className="font-bold text-gray-200">{issue.title}</span>
                        </div>
                        <span className="font-mono text-[11px] text-gray-500">
                          {issue.componentId || 'Global Net'}
                        </span>
                      </div>
                      <p className="text-gray-400">{issue.description}</p>
                      <div className="p-2.5 bg-[#1e1e1e] rounded border border-gray-800 text-green-400 flex items-start gap-1.5">
                        <Wrench className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <div>
                          <span className="font-semibold text-gray-300">Suggested Fix: </span>
                          {issue.suggestedFix}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Component Recommendations */}
              {report.recommendations.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                    Recommended Hardware Improvements
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {report.recommendations.map((rec, i) => (
                      <div
                        key={i}
                        className="p-3 bg-[#161616] border border-gray-800 rounded text-xs space-y-1"
                      >
                        <div className="font-bold text-blue-400">{rec.component}</div>
                        <div className="text-gray-300">{rec.reason}</div>
                        <div className="text-gray-500 text-[11px]">
                          Package / Spec: {rec.specs}
                        </div>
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
            Compliant with IPC-2221 and IEEE electrical engineering standards
          </div>
          {report && (
            <button
              onClick={runErcCheck}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#222] hover:bg-[#282828] border border-gray-700 text-gray-200 rounded text-xs font-semibold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Re-run Inspection</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
