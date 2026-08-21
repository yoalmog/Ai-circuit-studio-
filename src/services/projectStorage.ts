import { CircuitProject, CircuitComponent, Wire } from '../types/circuit';
import { COMPONENT_CATALOG } from '../components/catalog/componentDefinitions';

const STORAGE_KEY = 'tinkercore_circuit_projects_v1';
const CURRENT_ACTIVE_PROJECT_KEY = 'tinkercore_active_project_id';

export function getAllSavedProjects(): CircuitProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (err) {
    console.error('Failed to parse saved projects from localStorage:', err);
    return [];
  }
}

export function saveProjectToStorage(projectData: {
  id?: string;
  name: string;
  description?: string;
  targetMcu: string;
  components: CircuitComponent[];
  wires: Wire[];
  code: string;
}): CircuitProject {
  const existingList = getAllSavedProjects();
  const now = Date.now();

  const id = projectData.id || `proj_${now.toString(36)}_${Math.random().toString(36).substr(2, 5)}`;
  const existingIndex = existingList.findIndex((p) => p.id === id);

  const newProject: CircuitProject = {
    id,
    name: projectData.name.trim() || 'Untitled Circuit',
    description: projectData.description?.trim() || '',
    version: '2.4',
    createdAt: existingIndex >= 0 ? existingList[existingIndex].createdAt : now,
    updatedAt: now,
    targetMcu: projectData.targetMcu || 'arduino-uno',
    components: projectData.components,
    wires: projectData.wires,
    code: projectData.code,
    preview: {
      componentCount: projectData.components.length,
      wireCount: projectData.wires.length,
      targetMcu: projectData.targetMcu || 'arduino-uno',
    },
  };

  let updatedList: CircuitProject[];
  if (existingIndex >= 0) {
    updatedList = [...existingList];
    updatedList[existingIndex] = newProject;
  } else {
    updatedList = [newProject, ...existingList];
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
  localStorage.setItem(CURRENT_ACTIVE_PROJECT_KEY, id);
  return newProject;
}

export function deleteSavedProject(id: string): boolean {
  try {
    const existingList = getAllSavedProjects();
    const filtered = existingList.filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    if (localStorage.getItem(CURRENT_ACTIVE_PROJECT_KEY) === id) {
      localStorage.removeItem(CURRENT_ACTIVE_PROJECT_KEY);
    }
    return true;
  } catch (err) {
    console.error('Failed to delete project:', err);
    return false;
  }
}

export function duplicateSavedProject(id: string): CircuitProject | null {
  const list = getAllSavedProjects();
  const original = list.find((p) => p.id === id);
  if (!original) return null;

  return saveProjectToStorage({
    name: `${original.name} (Copy)`,
    description: original.description,
    targetMcu: original.targetMcu,
    components: JSON.parse(JSON.stringify(original.components)),
    wires: JSON.parse(JSON.stringify(original.wires)),
    code: original.code,
  });
}

export function exportProjectAsJSON(project: {
  name: string;
  description?: string;
  targetMcu: string;
  components: CircuitComponent[];
  wires: Wire[];
  code: string;
}) {
  const exportPayload = {
    app: 'TinkerCore Circuit Studio',
    version: '2.4',
    exportedAt: new Date().toISOString(),
    project: {
      name: project.name,
      description: project.description || '',
      targetMcu: project.targetMcu,
      components: project.components,
      wires: project.wires,
      code: project.code,
    },
  };

  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(exportPayload, null, 2)
  )}`;
  const downloadAnchor = document.createElement('a');
  const safeFilename = project.name.toLowerCase().replace(/[^a-z0-9]/gi, '_') || 'circuit_project';
  downloadAnchor.setAttribute('href', jsonString);
  downloadAnchor.setAttribute('download', `${safeFilename}.tinkercore.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function validateAndParseProjectJSON(jsonText: string): {
  success: boolean;
  project?: CircuitProject;
  error?: string;
} {
  try {
    const parsed = JSON.parse(jsonText);
    
    // Support direct project schema or wrapped schema
    const rawProject = parsed.project || parsed;

    if (!rawProject || typeof rawProject !== 'object') {
      return { success: false, error: 'Invalid JSON file structure.' };
    }

    if (!Array.isArray(rawProject.components)) {
      return { success: false, error: 'Project data missing "components" array.' };
    }

    if (!Array.isArray(rawProject.wires)) {
      return { success: false, error: 'Project data missing "wires" array.' };
    }

    // Hydrate missing pins or corrupted metadata
    const hydratedComponents: CircuitComponent[] = rawProject.components.map((c: any) => {
      const meta = COMPONENT_CATALOG[c.type] || COMPONENT_CATALOG['arduino-uno'];
      return {
        id: c.id || `comp_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        type: c.type || 'arduino-uno',
        label: c.label || (meta ? meta.name : 'Component'),
        x: typeof c.x === 'number' ? c.x : 200,
        y: typeof c.y === 'number' ? c.y : 200,
        rotation: typeof c.rotation === 'number' ? c.rotation : 0,
        properties: c.properties || (meta ? { ...meta.defaultProperties } : {}),
        pins: Array.isArray(c.pins) && c.pins.length > 0 ? c.pins : (meta ? JSON.parse(JSON.stringify(meta.pins)) : []),
      };
    });

    const project: CircuitProject = {
      id: rawProject.id || `proj_${Date.now().toString(36)}`,
      name: rawProject.name || 'Imported Circuit Project',
      description: rawProject.description || '',
      version: rawProject.version || '2.4',
      createdAt: rawProject.createdAt || Date.now(),
      updatedAt: Date.now(),
      targetMcu: rawProject.targetMcu || 'arduino-uno',
      components: hydratedComponents,
      wires: rawProject.wires || [],
      code: typeof rawProject.code === 'string' ? rawProject.code : '// Imported project firmware\nvoid setup() {}\nvoid loop() {}',
      preview: {
        componentCount: hydratedComponents.length,
        wireCount: (rawProject.wires || []).length,
        targetMcu: rawProject.targetMcu || 'arduino-uno',
      },
    };

    return { success: true, project };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to parse JSON file.' };
  }
}
