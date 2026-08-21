import React, { useState, useEffect, useRef } from 'react';
import {
  FolderOpen,
  Save,
  Download,
  Upload,
  Trash2,
  Copy,
  Plus,
  Clock,
  Cpu,
  Layers,
  Zap,
  AlertCircle,
  X,
  FileJson,
  Search,
  Check,
  Sparkles,
} from 'lucide-react';
import { CircuitComponent, Wire, CircuitProject } from '../../types/circuit';
import {
  getAllSavedProjects,
  saveProjectToStorage,
  deleteSavedProject,
  duplicateSavedProject,
  exportProjectAsJSON,
  validateAndParseProjectJSON,
} from '../../services/projectStorage';
import { STARTER_TEMPLATES } from '../../data/starterTemplates';

interface ProjectManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenNewProject?: () => void;
  currentProject: {
    id?: string;
    name: string;
    description?: string;
    targetMcu: string;
    components: CircuitComponent[];
    wires: Wire[];
    code: string;
  };
  onLoadProject: (project: {
    id?: string;
    name: string;
    description?: string;
    targetMcu: string;
    components: CircuitComponent[];
    wires: Wire[];
    code: string;
  }) => void;
  onSaveCurrentSuccess?: (savedProject: CircuitProject) => void;
}

export const ProjectManagerModal: React.FC<ProjectManagerModalProps> = ({
  isOpen,
  onClose,
  onOpenNewProject,
  currentProject,
  onLoadProject,
  onSaveCurrentSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<'saved' | 'save' | 'import' | 'templates'>('saved');
  const [savedProjects, setSavedProjects] = useState<CircuitProject[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Save Tab State
  const [saveName, setSaveName] = useState(currentProject.name);
  const [saveDesc, setSaveDesc] = useState(currentProject.description || '');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Import Tab State
  const [dragActive, setDragActive] = useState(false);
  const [importPreview, setImportPreview] = useState<CircuitProject | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      refreshProjects();
      setSaveName(currentProject.name);
      setSaveDesc(currentProject.description || '');
      setImportPreview(null);
      setImportError(null);
    }
  }, [isOpen, currentProject]);

  const refreshProjects = () => {
    setSavedProjects(getAllSavedProjects());
  };

  if (!isOpen) return null;

  const filteredProjects = savedProjects.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.targetMcu.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleSaveSubmit = (asNew: boolean = false) => {
    if (!saveName.trim()) return;

    const saved = saveProjectToStorage({
      id: asNew ? undefined : currentProject.id,
      name: saveName.trim(),
      description: saveDesc.trim(),
      targetMcu: currentProject.targetMcu,
      components: currentProject.components,
      wires: currentProject.wires,
      code: currentProject.code,
    });

    refreshProjects();
    setSaveToast(`Project "${saved.name}" saved successfully!`);
    setTimeout(() => setSaveToast(null), 3000);
    if (onSaveCurrentSuccess) {
      onSaveCurrentSuccess(saved);
    }
  };

  const handleExportCurrent = () => {
    exportProjectAsJSON({
      name: saveName || currentProject.name,
      description: saveDesc,
      targetMcu: currentProject.targetMcu,
      components: currentProject.components,
      wires: currentProject.wires,
      code: currentProject.code,
    });
  };

  const handleDelete = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      deleteSavedProject(id);
      refreshProjects();
    }
  };

  const handleDuplicate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    duplicateSavedProject(id);
    refreshProjects();
  };

  const handleExportSaved = (proj: CircuitProject, e: React.MouseEvent) => {
    e.stopPropagation();
    exportProjectAsJSON(proj);
  };

  const handleLoadSaved = (proj: CircuitProject) => {
    onLoadProject({
      id: proj.id,
      name: proj.name,
      description: proj.description,
      targetMcu: proj.targetMcu,
      components: proj.components,
      wires: proj.wires,
      code: proj.code,
    });
    onClose();
  };

  const handleFileUpload = (file: File) => {
    setImportError(null);
    setImportPreview(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const res = validateAndParseProjectJSON(text);
      if (res.success && res.project) {
        setImportPreview(res.project);
      } else {
        setImportError(res.error || 'Failed to read project JSON.');
      }
    };
    reader.onerror = () => {
      setImportError('Failed to read file.');
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleApplyImport = () => {
    if (!importPreview) return;
    saveProjectToStorage(importPreview);
    onLoadProject(importPreview);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[#181818] border border-gray-800 w-full max-w-4xl rounded-xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden text-gray-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-[#141414]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Project Manager & Storage
              </h2>
              <p className="text-xs text-gray-400">
                Save, load, export, and import your complete schematic circuits & firmware
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between px-6 border-b border-gray-800 bg-[#161616]">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === 'saved'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>Saved Projects</span>
              {savedProjects.length > 0 && (
                <span className="px-1.5 py-0.2 bg-gray-800 rounded text-[10px] text-gray-300 font-mono">
                  {savedProjects.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('save')}
              className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === 'save'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Current Project</span>
            </button>

            <button
              onClick={() => setActiveTab('import')}
              className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === 'import'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import / Upload JSON</span>
            </button>

            <button
              onClick={() => setActiveTab('templates')}
              className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                activeTab === 'templates'
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-gray-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Starter Examples</span>
            </button>
          </div>

          {onOpenNewProject && (
            <button
              onClick={() => {
                onClose();
                onOpenNewProject();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Project</span>
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: SAVED PROJECTS */}
          {activeTab === 'saved' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search saved projects by name, MCU, or description..."
                    className="w-full pl-9 pr-4 py-2 bg-[#0e0e0e] border border-gray-800 rounded-lg text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <button
                  onClick={() => setActiveTab('save')}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors shadow-sm shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Save Active Canvas</span>
                </button>
              </div>

              {filteredProjects.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-gray-800 rounded-xl bg-[#131313]">
                  <FolderOpen className="w-10 h-10 text-gray-600 mx-auto mb-3" />
                  <h3 className="text-sm font-semibold text-gray-300">No saved projects yet</h3>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1 mb-4">
                    Save your active circuit canvas or import an existing JSON project file to build your library.
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => setActiveTab('save')}
                      className="px-3.5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors"
                    >
                      Save Current Project
                    </button>
                    <button
                      onClick={() => setActiveTab('templates')}
                      className="px-3.5 py-1.5 rounded-md bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold transition-colors"
                    >
                      Explore Starters
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {filteredProjects.map((proj) => {
                    const isCurrentlyActive = proj.id === currentProject.id || proj.name === currentProject.name;
                    return (
                      <div
                        key={proj.id}
                        onClick={() => handleLoadSaved(proj)}
                        className={`group relative p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                          isCurrentlyActive
                            ? 'bg-blue-950/20 border-blue-500/50 hover:border-blue-400'
                            : 'bg-[#1e1e1e] hover:bg-[#232323] border-gray-800 hover:border-gray-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div>
                              <div className="text-sm font-bold text-gray-100 group-hover:text-blue-400 transition-colors flex items-center gap-2">
                                <span>{proj.name}</span>
                                {isCurrentlyActive && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono uppercase font-normal border border-blue-500/30">
                                    Current
                                  </span>
                                )}
                              </div>
                              {proj.description && (
                                <p className="text-xs text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                                  {proj.description}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] text-gray-400">
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#121212] border border-gray-800 font-mono text-gray-300">
                              <Cpu className="w-3 h-3 text-blue-400" />
                              {proj.targetMcu.toUpperCase()}
                            </span>
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#121212] border border-gray-800 font-mono">
                              <Layers className="w-3 h-3 text-emerald-400" />
                              {proj.components.length} parts
                            </span>
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-[#121212] border border-gray-800 font-mono">
                              <Zap className="w-3 h-3 text-amber-400" />
                              {proj.wires.length} wires
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-800/80 text-[11px] text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-gray-500" />
                            {new Date(proj.updatedAt).toLocaleDateString()}
                          </span>

                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={(e) => handleExportSaved(proj, e)}
                              title="Export as .JSON"
                              className="p-1.5 rounded bg-[#141414] hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => handleDuplicate(proj.id, e)}
                              title="Duplicate project"
                              className="p-1.5 rounded bg-[#141414] hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => handleDelete(proj.id, proj.name, e)}
                              title="Delete project"
                              className="p-1.5 rounded bg-[#141414] hover:bg-red-950/60 text-gray-400 hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleLoadSaved(proj)}
                              className="ml-1 px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[11px] transition-colors"
                            >
                              Load
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SAVE CURRENT PROJECT */}
          {activeTab === 'save' && (
            <div className="max-w-xl mx-auto space-y-5">
              {saveToast && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs animate-in fade-in">
                  <Check className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{saveToast}</span>
                </div>
              )}

              <div className="p-4 rounded-xl bg-[#141414] border border-gray-800 space-y-3">
                <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Active Circuit Snapshot
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-[#1e1e1e] rounded-lg border border-gray-800">
                    <div className="text-lg font-bold text-white font-mono">{currentProject.components.length}</div>
                    <div className="text-[11px] text-gray-400">Components</div>
                  </div>
                  <div className="p-3 bg-[#1e1e1e] rounded-lg border border-gray-800">
                    <div className="text-lg font-bold text-white font-mono">{currentProject.wires.length}</div>
                    <div className="text-[11px] text-gray-400">Wires</div>
                  </div>
                  <div className="p-3 bg-[#1e1e1e] rounded-lg border border-gray-800">
                    <div className="text-sm font-bold text-blue-400 font-mono mt-1">
                      {currentProject.targetMcu.toUpperCase()}
                    </div>
                    <div className="text-[11px] text-gray-400">Target MCU</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Project Name *
                  </label>
                  <input
                    type="text"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    placeholder="e.g. Smart Greenhouse Controller"
                    className="w-full px-3.5 py-2.5 bg-[#0e0e0e] border border-gray-800 rounded-lg text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Project Description (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={saveDesc}
                    onChange={(e) => setSaveDesc(e.target.value)}
                    placeholder="Provide pinout notes, hardware specifications, or project details..."
                    className="w-full px-3.5 py-2 bg-[#0e0e0e] border border-gray-800 rounded-lg text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={() => handleSaveSubmit(false)}
                    disabled={!saveName.trim()}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Project</span>
                  </button>

                  <button
                    onClick={() => handleSaveSubmit(true)}
                    disabled={!saveName.trim()}
                    className="flex items-center gap-2 py-2.5 px-4 rounded-lg bg-[#242424] hover:bg-[#2c2c2c] disabled:opacity-50 text-gray-200 text-xs font-semibold border border-gray-700 transition-colors cursor-pointer"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Save as New Copy</span>
                  </button>

                  <button
                    onClick={handleExportCurrent}
                    className="flex items-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export JSON</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: IMPORT / UPLOAD JSON */}
          {activeTab === 'import' && (
            <div className="max-w-xl mx-auto space-y-5">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.tinkercore.json"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleFileUpload(e.target.files[0]);
                  }
                }}
              />

              {/* Drag and drop box */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`p-8 border-2 border-dashed rounded-xl text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-blue-500 bg-blue-950/20'
                    : 'border-gray-800 hover:border-gray-700 bg-[#131313]'
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto mb-3">
                  <FileJson className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-semibold text-gray-200">
                  Drop project JSON file here, or <span className="text-blue-400 underline">browse</span>
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Supports .json exported from TinkerCore Circuit Studio
                </p>
              </div>

              {importError && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{importError}</span>
                </div>
              )}

              {importPreview && (
                <div className="p-4 rounded-xl bg-[#1e1e1e] border border-blue-500/40 space-y-3 animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <span>{importPreview.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                        Valid Project
                      </span>
                    </h4>
                    <span className="text-xs text-gray-400 font-mono">
                      MCU: {importPreview.targetMcu.toUpperCase()}
                    </span>
                  </div>

                  {importPreview.description && (
                    <p className="text-xs text-gray-400 leading-relaxed">
                      {importPreview.description}
                    </p>
                  )}

                  <div className="flex items-center gap-3 text-xs text-gray-300 pt-2 border-t border-gray-800">
                    <span>{importPreview.components.length} components</span>
                    <span>•</span>
                    <span>{importPreview.wires.length} wires</span>
                    <span>•</span>
                    <span>{importPreview.code ? 'Firmware included' : 'No code'}</span>
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      onClick={() => setImportPreview(null)}
                      className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleApplyImport}
                      className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors shadow-md"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Load into Workspace</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: STARTER TEMPLATES */}
          {activeTab === 'templates' && (
            <div className="space-y-4">
              <div className="text-xs text-gray-400">
                Choose from pre-engineered starter circuits with ready-to-simulate firmware and wiring.
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {STARTER_TEMPLATES.map((tmpl) => (
                  <div
                    key={tmpl.id}
                    onClick={() => {
                      onLoadProject({
                        name: tmpl.name,
                        description: tmpl.description,
                        targetMcu: tmpl.targetMcu,
                        components: tmpl.components,
                        wires: tmpl.wires,
                        code: tmpl.code,
                      });
                      onClose();
                    }}
                    className="group p-4 rounded-xl bg-[#1e1e1e] hover:bg-[#242424] border border-gray-800 hover:border-blue-500/50 cursor-pointer transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-semibold uppercase">
                          {tmpl.category}
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono">
                          {tmpl.targetMcu.toUpperCase()}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-gray-100 group-hover:text-blue-400 transition-colors">
                        {tmpl.name}
                      </h4>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                        {tmpl.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-800/80 text-[11px] text-gray-400">
                      <span>{tmpl.components.length} components • {tmpl.wires.length} wires</span>
                      <span className="text-blue-400 font-semibold group-hover:underline">Load &rarr;</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-gray-800 bg-[#141414] flex items-center justify-between text-xs text-gray-500">
          <div>
            Auto-saves locally • Use <kbd className="px-1.5 py-0.5 rounded bg-gray-800 text-gray-300 font-mono">Ctrl+S</kbd> to quick save
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
