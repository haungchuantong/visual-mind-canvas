import type { Connection, Edge, Node } from '@xyflow/react';
import { MarkerType } from '@xyflow/react';
import type { CanvasProject, CanvasSnapshot, DesignerEdge, DesignerNode, NodeKind, ProjectCategory } from '../types';
import { defaultStyleConfig, projectCategories } from '../types';

export const STORAGE_KEY = 'design-relation-canvas:v1';
export const LIBRARY_STORAGE_KEY = 'visual-mind-canvas:projects:v2';

export function createId(prefix: string) {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function sanitizeNodes(nodes: DesignerNode[]): DesignerNode[] {
  return nodes.map((node) => ({
    ...node,
    selected: false,
    dragging: false,
    data: {
      ...node.data,
      styleConfig: {
        ...defaultStyleConfig,
        ...node.data.styleConfig,
      },
    },
  }));
}

export function sanitizeEdges(edges: DesignerEdge[]): DesignerEdge[] {
  return edges.map((edge) => ({
    ...edge,
    selected: false,
  }));
}

export function readSnapshot(): CanvasSnapshot {
  const fallback: CanvasSnapshot = {
    projectName: 'Design Relation Canvas',
    nodes: [],
    edges: [],
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<CanvasSnapshot>;

    return {
      projectName: parsed.projectName || fallback.projectName,
      nodes: Array.isArray(parsed.nodes) ? sanitizeNodes(parsed.nodes as DesignerNode[]) : [],
      edges: Array.isArray(parsed.edges) ? sanitizeEdges(parsed.edges as DesignerEdge[]) : [],
    };
  } catch {
    return fallback;
  }
}

export function writeSnapshot(snapshot: CanvasSnapshot) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      projectName: snapshot.projectName,
      nodes: sanitizeNodes(snapshot.nodes),
      edges: sanitizeEdges(snapshot.edges),
    }),
  );
}

function normalizeCategory(category: unknown): ProjectCategory {
  return typeof category === 'string' && projectCategories.includes(category as ProjectCategory) ? (category as ProjectCategory) : '未分类';
}

export function normalizeProject(project: Partial<CanvasProject>): CanvasProject {
  const now = new Date().toISOString();

  return {
    id: project.id || createId('project'),
    name: project.name || 'Untitled Canvas',
    category: normalizeCategory(project.category),
    tags: Array.isArray(project.tags) ? project.tags.map(String).filter(Boolean) : [],
    nodes: Array.isArray(project.nodes) ? sanitizeNodes(project.nodes as DesignerNode[]) : [],
    edges: Array.isArray(project.edges) ? sanitizeEdges(project.edges as DesignerEdge[]) : [],
    createdAt: project.createdAt || now,
    updatedAt: project.updatedAt || now,
    lastOpenedAt: project.lastOpenedAt,
    thumbnail: project.thumbnail,
    favorite: Boolean(project.favorite),
    deleted: Boolean(project.deleted),
  };
}

export function readProjects(): CanvasProject[] {
  try {
    const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((project) => normalizeProject(project));
      }
    }
  } catch {
    return [];
  }

  const legacy = readSnapshot();
  if (legacy.nodes.length || legacy.edges.length) {
    const migrated = normalizeProject({
      name: legacy.projectName,
      category: '未分类',
      tags: ['Migrated'],
      nodes: legacy.nodes,
      edges: legacy.edges,
      lastOpenedAt: new Date().toISOString(),
    });
    writeProjects([migrated]);
    return [migrated];
  }

  return [];
}

export function writeProjects(projects: CanvasProject[]) {
  try {
    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(projects.map((project) => normalizeProject(project))));
  } catch {
    const compactProjects = projects.map((project) => normalizeProject({ ...project, thumbnail: undefined }));
    try {
      localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(compactProjects));
    } catch {
      // Storage can be blocked or full in some browsers. Keep the running app alive.
    }
  }
}

export function createNode(kind: NodeKind, position: { x: number; y: number }, extras: Partial<DesignerNode['data']> = {}): DesignerNode {
  const id = createId(kind);
  const baseData = {
    kind,
    styleConfig: { ...defaultStyleConfig },
    ...extras,
  };

  const sizeByKind: Record<NodeKind, Node['style']> = {
    text: { width: 230, minHeight: 92 },
    image: { width: 300, height: 230 },
    swatch: { width: 190, height: 218 },
    note: { width: 290, minHeight: 230 },
    pattern: { width: 225, height: 215 },
  };

  return {
    id,
    type: kind,
    position,
    selected: true,
    data: baseData,
    style: sizeByKind[kind],
  };
}

export function createEdge(connection: Connection): Edge {
  return {
    ...connection,
    id: createId('edge'),
    type: 'smoothstep',
    label: '关系',
    labelBgPadding: [8, 4],
    labelBgBorderRadius: 8,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 15,
      height: 15,
      color: '#3f403a',
    },
    style: {
      stroke: '#3f403a',
      strokeWidth: 1.35,
    },
  };
}
