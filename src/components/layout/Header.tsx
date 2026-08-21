import React, { useState } from 'react';
import {
  Play,
  Square,
  Code2,
  FileText,
  PackageCheck,
  Sparkles,
  ShieldCheck,
  LayoutGrid,
  Bot,
  Layers,
  Zap,
  Share2,
  Download,
  FolderOpen,
  Send,
  Save,
  Plus,
} from 'lucide-react';
import { STARTER_TEMPLATES } from '../../data/starterTemplates';

interface HeaderProps {
  projectName: string;
  isSimulationRunning: boolean;
  onToggleSimulation: () => void;
  onOpenCode: () => void;
  onOpenSchematic: () => void;
  onOpenBOM: () => void;
  onOpenAIGenerate: () => void;
  onOpenAIErc: () => void;
  onOpenAIOptimize: () => void;
  onToggleAIChat: () => void;
  onLoadTemplate: (templateId: string) => void;
  onOpenNewProject: () => void;
  onOpenProjectManager: () => void;
  onQuickSave: () => void;
  targetMcu: string;
}

export const Header: React.FC<HeaderProps> = ({
  projectName,
  isSimulationRunning,
  onToggleSimulation,
  onOpenCode,
  onOpenSchematic,
  onOpenBOM,
  onOpenAIGenerate,
  onOpenAIErc,
  onOpenAIOptimize,
  onToggleAIChat,
  onLoadTemplate,
  onOpenNewProject,
  onOpenProjectManager,
  onQuickSave,
  targetMcu,
}) => {
  return (
    <header className="h-14 bg-[#161616] border-b border-gray-800 px-4 flex items-center justify-between select-none z-30 relative shadow-sm text-gray-200">
      {/* Brand & Navigation Modes */}
      <div className="flex items-center gap-3 xl:gap-5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center text-white shadow-sm shadow-blue-600/30">
            <Zap className="w-4 h-4 fill-current" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-base tracking-tight text-white">
              TINKER<span className="text-blue-400">CORE</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 font-mono border border-blue-500/20 uppercase hidden sm:inline-block">
              v2.4
            </span>
          </div>
        </div>

        {/* Project Actions: New, Open, Quick Save, and Name Pill */}
        <div className="flex items-center gap-1.5 pl-3 border-l border-gray-800">
          <button
            onClick={onOpenNewProject}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-all cursor-pointer shadow-sm shadow-blue-600/20"
            title="Create New Project (Ctrl+N)"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New</span>
          </button>

          <button
            onClick={onOpenProjectManager}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#202020] hover:bg-[#282828] text-xs font-semibold text-gray-200 border border-gray-700/80 hover:border-blue-500/60 transition-all cursor-pointer shadow-sm group"
            title="Open Project Manager / Saved Projects (Ctrl+O)"
          >
            <FolderOpen className="w-3.5 h-3.5 text-blue-400 group-hover:scale-105 transition-transform" />
            <span className="hidden md:inline">Open</span>
          </button>

          <button
            onClick={onOpenProjectManager}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#181818] hover:bg-[#222222] text-xs font-medium text-gray-300 border border-gray-800 hover:border-gray-700 transition-all cursor-pointer max-w-[120px] lg:max-w-[160px] truncate"
            title={`Active Project: ${projectName} (Click to manage)`}
          >
            <span className="truncate">{projectName}</span>
          </button>

          <button
            onClick={onQuickSave}
            className="p-1.5 rounded-lg bg-[#202020] hover:bg-blue-600/20 text-gray-400 hover:text-blue-400 border border-gray-700/80 hover:border-blue-500/50 transition-colors cursor-pointer"
            title="Quick Save Active Project (Ctrl+S)"
          >
            <Save className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Navigation Tabs Mode Buttons */}
        <div className="hidden lg:flex items-center gap-3 xl:gap-4 text-xs font-semibold text-gray-400">
          <button
            onClick={onOpenSchematic}
            className="hover:text-gray-200 transition-colors py-4 px-1 cursor-pointer flex items-center gap-1.5"
            title="Exportable Symbolic Schematic View"
          >
            <FileText className="w-3.5 h-3.5 text-gray-400" />
            <span>SCHEMATIC</span>
          </button>
          <button
            onClick={onOpenCode}
            className="hover:text-gray-200 transition-colors py-4 px-1 cursor-pointer flex items-center gap-1.5"
            title="Open Virtual MCU Firmware IDE & Serial Monitor"
          >
            <Code2 className="w-3.5 h-3.5 text-blue-400" />
            <span>FIRMWARE</span>
          </button>
          <button
            onClick={onOpenAIOptimize}
            className="hover:text-gray-200 transition-colors py-4 px-1 cursor-pointer flex items-center gap-1.5"
            title="Optimize Signal Integrity & Layout"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-gray-400" />
            <span>LAYOUT</span>
          </button>
          <button
            onClick={onOpenBOM}
            className="hover:text-gray-200 transition-colors py-4 px-1 cursor-pointer flex items-center gap-1.5"
            title="Bill of Materials (BOM) Generator"
          >
            <PackageCheck className="w-3.5 h-3.5 text-gray-400" />
            <span>BOM</span>
          </button>
        </div>
      </div>

      {/* Center & Right AI Search / Action Bar */}
      <div className="flex items-center gap-3">
        {/* Quick Natural Language AI Generator Prompt Bar */}
        <div
          onClick={onOpenAIGenerate}
          className="hidden sm:flex items-center bg-[#1F1F1F] hover:bg-[#252525] rounded-md px-3 py-1.5 border border-gray-700 hover:border-blue-500/60 w-64 md:w-80 cursor-pointer transition-colors group shadow-inner"
          title="Click to describe a circuit to generate with Gemini AI"
        >
          <span className="text-blue-400 mr-2 text-xs">✨</span>
          <span className="text-xs text-gray-400 group-hover:text-gray-300 truncate italic">
            Describe a circuit (e.g. &quot;ESP32 weather station&quot;)
          </span>
        </div>

        {/* AI ERC Debugger button */}
        <button
          onClick={onOpenAIErc}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1F1F1F] hover:bg-[#282828] text-gray-300 hover:text-white border border-gray-700 text-xs font-semibold transition-colors"
          title="Electrical Rule Check & Debugger"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-red-400" />
          <span className="hidden md:inline">ERC Check</span>
        </button>

        {/* AI Chat Copilot Drawer button */}
        <button
          onClick={onToggleAIChat}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-semibold transition-colors"
          title="AI Electronics Engineer Chat"
        >
          <Bot className="w-3.5 h-3.5 text-blue-400" />
          <span className="hidden md:inline">AI Copilot</span>
        </button>

        {/* Primary Simulate Play / Stop Button */}
        <button
          onClick={onToggleSimulation}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-xs font-bold transition-all shadow-md ${
            isSimulationRunning
              ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/25 animate-pulse'
              : 'bg-green-600 hover:bg-green-700 text-white shadow-green-600/25'
          }`}
        >
          {isSimulationRunning ? (
            <>
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>STOP</span>
            </>
          ) : (
            <>
              <div className="w-0 h-0 border-t-[5px] border-t-transparent border-l-[8px] border-l-white border-b-[5px] border-b-transparent"></div>
              <span>SIMULATE</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};

