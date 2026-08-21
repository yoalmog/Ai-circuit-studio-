import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  CircuitComponent,
  ComponentType,
  Wire,
  SimulationState,
  SerialLogItem,
  SerialPlotPoint,
  CircuitGenerationResult,
} from './types/circuit';
import { COMPONENT_CATALOG } from './components/catalog/componentDefinitions';
import { STARTER_TEMPLATES } from './data/starterTemplates';
import { CircuitSimulator } from './simulation/engine';
import { VirtualMcuRuntime } from './simulation/mcuRuntime';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { CircuitCanvas } from './components/canvas/CircuitCanvas';
import { PropertiesPanel } from './components/properties/PropertiesPanel';
import { CodeEditorModal } from './components/code/CodeEditorModal';
import { SchematicView } from './components/schematic/SchematicView';
import { BOMView } from './components/bom/BOMView';
import { AICircuitGenerator } from './components/ai/AICircuitGenerator';
import { AIErcDebugger } from './components/ai/AIErcDebugger';
import { AILayoutOptimizer } from './components/ai/AILayoutOptimizer';
import { AIChatDrawer } from './components/ai/AIChatDrawer';
import { ProjectManagerModal } from './components/project/ProjectManagerModal';
import { NewProjectModal } from './components/project/NewProjectModal';
import { saveProjectToStorage, exportProjectAsJSON } from './services/projectStorage';
import { Check } from 'lucide-react';

export default function App() {
  const initialTemplate = STARTER_TEMPLATES[0];

  // Project Info & Storage
  const [projectId, setProjectId] = useState<string>(`proj_${initialTemplate.id}`);
  const [projectDescription, setProjectDescription] = useState<string>(initialTemplate.description);
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Circuit Canvas States
  const [components, setComponents] = useState<CircuitComponent[]>(() =>
    initialTemplate.components.map((c) => {
      const meta = COMPONENT_CATALOG[c.type] || COMPONENT_CATALOG['arduino-uno'];
      return {
        ...c,
        pins: c.pins.length > 0 ? c.pins : JSON.parse(JSON.stringify(meta.pins)),
      };
    })
  );
  const [wires, setWires] = useState<Wire[]>(initialTemplate.wires);
  const [code, setCode] = useState<string>(initialTemplate.code);
  const [targetMcu, setTargetMcu] = useState<string>(initialTemplate.targetMcu);
  const [projectName, setProjectName] = useState<string>(initialTemplate.name);

  // Selection & Tools
  const [selectedCompId, setSelectedCompId] = useState<string | null>(null);
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [currentWireColor, setCurrentWireColor] = useState<string>('#3b82f6');
  const [isProbeActive, setIsProbeActive] = useState<boolean>(false);

  // Simulation & Logs State
  const [simulationState, setSimulationState] = useState<SimulationState>({
    isRunning: false,
    elapsedMs: 0,
    nodeVoltages: {},
    pinVoltages: {},
    ledBrightnesses: {},
    rgbColors: {},
    servoAngles: {},
    relayStates: {},
    oledBuffer: { lines: [] },
  });
  const [serialLogs, setSerialLogs] = useState<SerialLogItem[]>([]);
  const [serialPlotData, setSerialPlotData] = useState<SerialPlotPoint[]>([]);

  // Modals & Drawers
  const [isCodeOpen, setIsCodeOpen] = useState(false);
  const [isSchematicOpen, setIsSchematicOpen] = useState(false);
  const [isBOMOpen, setIsBOMOpen] = useState(false);
  const [isAIGenerateOpen, setIsAIGenerateOpen] = useState(false);
  const [isAIErcOpen, setIsAIErcOpen] = useState(false);
  const [isAIOptimizeOpen, setIsAIOptimizeOpen] = useState(false);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [isProjectManagerOpen, setIsProjectManagerOpen] = useState(false);
  const [isNewProjectOpen, setIsNewProjectOpen] = useState(false);

  // Simulation Singletons
  const simulatorRef = useRef<CircuitSimulator>(new CircuitSimulator());
  const mcuRuntimeRef = useRef<VirtualMcuRuntime>(new VirtualMcuRuntime());
  const animationFrameRef = useRef<number | null>(null);
  const lastTickTimeRef = useRef<number>(Date.now());

  // Handle Serial log callbacks from virtual MCU
  useEffect(() => {
    mcuRuntimeRef.current.setSerialCallback((text, type) => {
      const newLog: SerialLogItem = {
        id: `log_${Date.now()}_${Math.random()}`,
        timestamp: Date.now(),
        text,
        type,
      };
      setSerialLogs((prev) => [...prev.slice(-200), newLog]);

      // Check if text is numeric telemetry for the Serial Plotter
      const numMatch = text.match(/[-+]?[0-9]*\.?[0-9]+/g);
      if (numMatch && numMatch.length > 0) {
        const values: Record<string, number> = {};
        numMatch.forEach((v, idx) => {
          values[`Ch ${idx + 1}`] = parseFloat(v);
        });
        setSerialPlotData((prev) => [
          ...prev.slice(-60),
          { timestamp: Date.now(), values },
        ]);
      }
    });
  }, []);

  // Main Simulation Step Loop
  const runSimulationTick = useCallback(() => {
    if (!simulationState.isRunning) return;

    const now = Date.now();
    const deltaMs = Math.min(50, now - lastTickTimeRef.current);
    lastTickTimeRef.current = now;

    // 1. Step Virtual MCU
    mcuRuntimeRef.current.step(components, deltaMs);

    // 2. Step Circuit Physical Simulation (Voltage propagation, LEDs, audio)
    const nextSimState = simulatorRef.current.simulateStep(components, wires, deltaMs);
    
    // 3. Merge MCU peripherals
    nextSimState.oledBuffer = mcuRuntimeRef.current.getOledBuffer();
    const runtimeAudio = mcuRuntimeRef.current.getAudioTone();
    if (runtimeAudio && runtimeAudio.active) {
      nextSimState.audioTone = runtimeAudio;
    }
    const runtimeServos = mcuRuntimeRef.current.getServoAngles();
    Object.assign(nextSimState.servoAngles, runtimeServos);

    setSimulationState(nextSimState);

    animationFrameRef.current = requestAnimationFrame(runSimulationTick);
  }, [simulationState.isRunning, components, wires]);

  useEffect(() => {
    if (simulationState.isRunning) {
      lastTickTimeRef.current = Date.now();
      animationFrameRef.current = requestAnimationFrame(runSimulationTick);
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [simulationState.isRunning, runSimulationTick]);

  // Toggle Simulation Run/Stop
  const handleToggleSimulation = () => {
    if (!simulationState.isRunning) {
      // Start
      mcuRuntimeRef.current.loadProgram(code, targetMcu);
      simulatorRef.current.start();
      setSimulationState((prev) => ({ ...prev, isRunning: true }));
      setSerialLogs((prev) => [
        ...prev,
        {
          id: `log_init_${Date.now()}`,
          timestamp: Date.now(),
          text: `[SYSTEM] Virtual MCU Runtime initialized with target: ${targetMcu.toUpperCase()}`,
          type: 'system',
        },
      ]);
    } else {
      // Stop
      simulatorRef.current.stop();
      setSimulationState((prev) => ({ ...prev, isRunning: false }));
    }
  };

  // Handle Load Project (from LocalStorage, JSON import, or Template)
  const handleLoadProject = (proj: {
    id?: string;
    name: string;
    description?: string;
    targetMcu: string;
    components: CircuitComponent[];
    wires: Wire[];
    code: string;
  }) => {
    if (simulationState.isRunning) {
      simulatorRef.current.stop();
    }
    setProjectId(proj.id || `proj_${Date.now().toString(36)}`);
    setProjectName(proj.name);
    setProjectDescription(proj.description || '');
    setTargetMcu(proj.targetMcu);
    setComponents(proj.components);
    setWires(proj.wires);
    setCode(proj.code);
    setSelectedCompId(null);
    setSelectedWireId(null);
    setSerialLogs([]);
    setSerialPlotData([]);
    setSimulationState({
      isRunning: false,
      elapsedMs: 0,
      nodeVoltages: {},
      pinVoltages: {},
      ledBrightnesses: {},
      rgbColors: {},
      servoAngles: {},
      relayStates: {},
      oledBuffer: { lines: [] },
    });
    setSaveToast(`Loaded "${proj.name}"`);
    setTimeout(() => setSaveToast(null), 2500);
  };

  // Quick Save Active Project
  const handleQuickSave = () => {
    const saved = saveProjectToStorage({
      id: projectId,
      name: projectName,
      description: projectDescription,
      targetMcu,
      components,
      wires,
      code,
    });
    setProjectId(saved.id);
    setSaveToast(`Saved "${saved.name}" to workspace`);
    setTimeout(() => setSaveToast(null), 2500);
  };

  // Global Keyboard Shortcuts (Ctrl+S to Save, Ctrl+O to Open, Ctrl+N for New Project)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key.toLowerCase() === 's') {
          e.preventDefault();
          handleQuickSave();
        } else if (e.key.toLowerCase() === 'o') {
          e.preventDefault();
          setIsProjectManagerOpen(true);
        } else if (e.key.toLowerCase() === 'n') {
          e.preventDefault();
          setIsNewProjectOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [projectId, projectName, projectDescription, targetMcu, components, wires, code]);

  // Handle Create New Project
  const handleCreateNewProject = (newProj: {
    name: string;
    description: string;
    targetMcu: string;
    components: CircuitComponent[];
    wires: Wire[];
    code: string;
  }) => {
    const newId = `proj_${Date.now().toString(36)}`;
    handleLoadProject({
      id: newId,
      name: newProj.name,
      description: newProj.description,
      targetMcu: newProj.targetMcu,
      components: newProj.components,
      wires: newProj.wires,
      code: newProj.code,
    });
    // Auto-save new project
    saveProjectToStorage({
      id: newId,
      name: newProj.name,
      description: newProj.description,
      targetMcu: newProj.targetMcu,
      components: newProj.components,
      wires: newProj.wires,
      code: newProj.code,
    });
    setSaveToast(`Created new project "${newProj.name}"`);
    setTimeout(() => setSaveToast(null), 2500);
  };

  // Load Starter Template
  const handleLoadTemplate = (templateId: string) => {
    const tmpl = STARTER_TEMPLATES.find((t) => t.id === templateId);
    if (!tmpl) return;
    handleLoadProject({
      id: `proj_${tmpl.id}`,
      name: tmpl.name,
      description: tmpl.description,
      targetMcu: tmpl.targetMcu,
      components: tmpl.components.map((c) => {
        const meta = COMPONENT_CATALOG[c.type] || COMPONENT_CATALOG['arduino-uno'];
        return {
          ...c,
          pins: c.pins.length > 0 ? c.pins : JSON.parse(JSON.stringify(meta.pins)),
        };
      }),
      wires: tmpl.wires,
      code: tmpl.code,
    });
  };

  // Add Component from Library
  const handleAddComponent = (type: string) => {
    const compType = type as ComponentType;
    const meta = COMPONENT_CATALOG[compType];
    if (!meta) return;

    const newId = `${type.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now().toString(36).substr(4)}`;
    const newComponent: CircuitComponent = {
      id: newId,
      type: compType,
      label: `${meta.name}`,
      x: 240 + (components.length % 5) * 40,
      y: 180 + (components.length % 4) * 35,
      rotation: 0,
      properties: { ...meta.defaultProperties },
      pins: JSON.parse(JSON.stringify(meta.pins)),
    };

    setComponents((prev) => [...prev, newComponent]);
    setSelectedCompId(newId);
  };

  // Update Component Position
  const handleUpdateComponentPosition = (id: string, x: number, y: number) => {
    setComponents((prev) => prev.map((c) => (c.id === id ? { ...c, x, y } : c)));
  };

  // Rotate Component
  const handleRotateComponent = (id: string) => {
    setComponents((prev) =>
      prev.map((c) => (c.id === id ? { ...c, rotation: ((c.rotation || 0) + 90) % 360 } : c))
    );
  };

  // Duplicate Component
  const handleDuplicateComponent = (id: string) => {
    const comp = components.find((c) => c.id === id);
    if (!comp) return;

    const meta = COMPONENT_CATALOG[comp.type] || COMPONENT_CATALOG['arduino-uno'];
    const newId = `${comp.type}_${Date.now().toString(36).substr(4)}`;
    const copy: CircuitComponent = {
      ...comp,
      id: newId,
      label: `${comp.label || meta.name} (Copy)`,
      x: comp.x + 40,
      y: comp.y + 40,
      pins: JSON.parse(JSON.stringify(meta.pins)),
    };

    setComponents((prev) => [...prev, copy]);
    setSelectedCompId(newId);
  };

  // Delete Component & Attached Wires
  const handleDeleteComponent = (id: string) => {
    setComponents((prev) => prev.filter((c) => c.id !== id));
    setWires((prev) => prev.filter((w) => w.fromCompId !== id && w.toCompId !== id));
    if (selectedCompId === id) setSelectedCompId(null);
  };

  // Add Wire
  const handleAddWire = (newWire: Wire) => {
    setWires((prev) => [...prev, newWire]);
  };

  // Delete Wire
  const handleDeleteWire = (wireId: string) => {
    setWires((prev) => prev.filter((w) => w.id !== wireId));
    if (selectedWireId === wireId) setSelectedWireId(null);
  };

  // Update Properties
  const handleUpdateComponentProperty = (id: string, newProps: Record<string, any>) => {
    setComponents((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, properties: { ...c.properties, ...newProps } } : c
      )
    );
  };

  // Update Label
  const handleUpdateComponentLabel = (id: string, label: string) => {
    setComponents((prev) => prev.map((c) => (c.id === id ? { ...c, label } : c)));
  };

  // Apply Generated Circuit from AI
  const handleApplyGeneratedCircuit = (result: CircuitGenerationResult) => {
    if (simulationState.isRunning) {
      simulatorRef.current.stop();
    }

    const loadedComps = result.components.map((c) => {
      const meta = COMPONENT_CATALOG[c.type] || COMPONENT_CATALOG['arduino-uno'];
      return {
        ...c,
        pins: c.pins && c.pins.length > 0 ? c.pins : JSON.parse(JSON.stringify(meta.pins)),
      };
    });

    setComponents(loadedComps);
    setWires(result.wires);
    setCode(result.code);
    setTargetMcu(result.targetMcu);
    setProjectName(result.name);
    setSelectedCompId(null);
    setSelectedWireId(null);
    setSerialLogs([]);
    setSerialPlotData([]);
    setSimulationState({
      isRunning: false,
      elapsedMs: 0,
      nodeVoltages: {},
      pinVoltages: {},
      ledBrightnesses: {},
      rgbColors: {},
      servoAngles: {},
      relayStates: {},
      oledBuffer: { lines: [] },
    });
  };

  // Apply AI Layout Optimization
  const handleApplyLayoutOptimization = (optimizedComponents: CircuitComponent[]) => {
    setComponents(optimizedComponents);
  };

  const selectedComponent = components.find((c) => c.id === selectedCompId) || null;

  return (
    <div className="flex flex-col w-screen h-screen bg-[#0F0F0F] text-gray-200 overflow-hidden font-sans">
      {/* Top Application Header */}
      <Header
        projectName={projectName}
        isSimulationRunning={simulationState.isRunning}
        onToggleSimulation={handleToggleSimulation}
        onOpenCode={() => setIsCodeOpen(true)}
        onOpenSchematic={() => setIsSchematicOpen(true)}
        onOpenBOM={() => setIsBOMOpen(true)}
        onOpenAIGenerate={() => setIsAIGenerateOpen(true)}
        onOpenAIErc={() => setIsAIErcOpen(true)}
        onOpenAIOptimize={() => setIsAIOptimizeOpen(true)}
        onToggleAIChat={() => setIsAIChatOpen(!isAIChatOpen)}
        onLoadTemplate={handleLoadTemplate}
        onOpenNewProject={() => setIsNewProjectOpen(true)}
        onOpenProjectManager={() => setIsProjectManagerOpen(true)}
        onQuickSave={handleQuickSave}
        targetMcu={targetMcu}
      />

      {/* Main Workspace Area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Component Library Sidebar */}
        <Sidebar onAddComponent={handleAddComponent} />

        {/* Center Interactive Circuit & Wire Canvas */}
        <div className="flex-1 h-full relative">
          <CircuitCanvas
            components={components}
            wires={wires}
            simulationState={simulationState}
            selectedCompId={selectedCompId}
            selectedWireId={selectedWireId}
            onSelectComponent={(id) => setSelectedCompId(id)}
            onSelectWire={(id) => setSelectedWireId(id)}
            onUpdateComponentPosition={handleUpdateComponentPosition}
            onRotateComponent={handleRotateComponent}
            onDeleteComponent={handleDeleteComponent}
            onDeleteWire={handleDeleteWire}
            onDuplicateComponent={handleDuplicateComponent}
            onAddWire={handleAddWire}
            onUpdateComponentProperty={handleUpdateComponentProperty}
            currentWireColor={currentWireColor}
            onChangeWireColor={(color) => setCurrentWireColor(color)}
            isProbeActive={isProbeActive}
            onToggleProbe={() => setIsProbeActive(!isProbeActive)}
          />
        </div>

        {/* Right Properties Inspector */}
        {selectedCompId && (
          <PropertiesPanel
            selectedComponent={selectedComponent}
            onClose={() => setSelectedCompId(null)}
            onUpdateProperties={handleUpdateComponentProperty}
            onUpdateLabel={handleUpdateComponentLabel}
            onRotate={handleRotateComponent}
            onDuplicate={handleDuplicateComponent}
            onDelete={handleDeleteComponent}
            isSimulationRunning={simulationState.isRunning}
          />
        )}
      </div>

      {/* Virtual Microcontroller C++ IDE & Serial Monitor Modal */}
      <CodeEditorModal
        isOpen={isCodeOpen}
        onClose={() => setIsCodeOpen(false)}
        code={code}
        onChangeCode={(newCode) => setCode(newCode)}
        targetMcu={targetMcu}
        onChangeTargetMcu={(mcu) => setTargetMcu(mcu)}
        isSimulationRunning={simulationState.isRunning}
        onToggleSimulation={handleToggleSimulation}
        serialLogs={serialLogs}
        serialPlotData={serialPlotData}
        onClearSerial={() => setSerialLogs([])}
        onSendSerial={(cmd) => {
          mcuRuntimeRef.current.injectSerialInput(cmd);
          setSerialLogs((prev) => [
            ...prev,
            {
              id: `cmd_${Date.now()}`,
              timestamp: Date.now(),
              text: cmd,
              type: 'tx',
            },
          ]);
        }}
      />

      {/* Schematic Diagram Modal */}
      <SchematicView
        isOpen={isSchematicOpen}
        onClose={() => setIsSchematicOpen(false)}
        components={components}
        wires={wires}
        projectName={projectName}
      />

      {/* Bill of Materials (BOM) Modal */}
      <BOMView
        isOpen={isBOMOpen}
        onClose={() => setIsBOMOpen(false)}
        components={components}
        projectName={projectName}
      />

      {/* AI Generate from Idea Modal */}
      <AICircuitGenerator
        isOpen={isAIGenerateOpen}
        onClose={() => setIsAIGenerateOpen(false)}
        onApplyGeneratedCircuit={handleApplyGeneratedCircuit}
      />

      {/* AI Electrical Rule Check (ERC) Debugger Modal */}
      <AIErcDebugger
        isOpen={isAIErcOpen}
        onClose={() => setIsAIErcOpen(false)}
        components={components}
        wires={wires}
        code={code}
      />

      {/* AI Layout & Signal Integrity Optimizer Modal */}
      <AILayoutOptimizer
        isOpen={isAIOptimizeOpen}
        onClose={() => setIsAIOptimizeOpen(false)}
        components={components}
        wires={wires}
        onApplyOptimization={handleApplyLayoutOptimization}
      />

      {/* AI Electronics Engineer Chat Drawer */}
      <AIChatDrawer
        isOpen={isAIChatOpen}
        onClose={() => setIsAIChatOpen(false)}
        components={components}
        wires={wires}
        code={code}
      />

      {/* Project Manager & Storage Modal */}
      <ProjectManagerModal
        isOpen={isProjectManagerOpen}
        onClose={() => setIsProjectManagerOpen(false)}
        onOpenNewProject={() => setIsNewProjectOpen(true)}
        currentProject={{
          id: projectId,
          name: projectName,
          description: projectDescription,
          targetMcu,
          components,
          wires,
          code,
        }}
        onLoadProject={handleLoadProject}
        onSaveCurrentSuccess={(savedProj) => {
          setProjectId(savedProj.id);
          setProjectName(savedProj.name);
          setProjectDescription(savedProj.description || '');
        }}
      />

      {/* New Project Creator Modal */}
      <NewProjectModal
        isOpen={isNewProjectOpen}
        onClose={() => setIsNewProjectOpen(false)}
        onCreateProject={handleCreateNewProject}
      />

      {/* Floating Save / Action Toast Notification */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-gray-900/95 border border-blue-500/50 text-white text-xs font-medium shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30">
            <Check className="w-3.5 h-3.5" />
          </div>
          <span>{saveToast}</span>
        </div>
      )}
    </div>
  );
}
