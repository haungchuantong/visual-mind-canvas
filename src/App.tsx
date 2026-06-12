import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type OnSelectionChangeParams,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { toPng } from 'html-to-image';
import { CanvasActionsContext } from './context/CanvasActions';
import { ContextMenu } from './components/ContextMenu';
import { EdgeContextMenu } from './components/EdgeContextMenu';
import { ProjectLibrary } from './components/ProjectLibrary';
import { PropertiesPanel } from './components/PropertiesPanel';
import { TopToolbar } from './components/TopToolbar';
import { nodeTypes } from './components/nodes';
import type { CanvasNodeData, CanvasProject, CanvasSnapshot, DesignerEdge, DesignerNode, NodeKind, ProjectCategory, StyleConfig } from './types';
import { createEdge, createId, createNode, normalizeProject, readProjects, sanitizeEdges, sanitizeNodes, writeProjects } from './utils/canvas';

type MenuState = {
  x: number;
  y: number;
  flowPosition: { x: number; y: number };
};

type EdgeMenuState = {
  x: number;
  y: number;
  edgeId: string;
};

type CanvasAppProps = {
  project: CanvasProject;
  onSaveProject: (project: CanvasProject) => void;
  onBackToLibrary: () => void;
};

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
}

function CanvasApp({ project, onSaveProject, onBackToLibrary }: CanvasAppProps) {
  const [projectName, setProjectName] = useState(project.name);
  const [nodes, setNodes] = useState<DesignerNode[]>(project.nodes);
  const [edges, setEdges] = useState<DesignerEdge[]>(project.edges);
  const [past, setPast] = useState<CanvasSnapshot[]>([]);
  const [future, setFuture] = useState<CanvasSnapshot[]>([]);
  const [menu, setMenu] = useState<MenuState | null>(null);
  const [edgeMenu, setEdgeMenu] = useState<EdgeMenuState | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState('已自动保存');

  const flowRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingImagePosition = useRef<{ x: number; y: number } | null>(null);
  const { screenToFlowPosition } = useReactFlow();
  const projectTagsKey = project.tags.join('\u0001');

  useEffect(() => {
    setProjectName(project.name);
    setNodes(sanitizeNodes(project.nodes));
    setEdges(sanitizeEdges(project.edges));
    setPast([]);
    setFuture([]);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setEdgeMenu(null);
  }, [project.id]);

  const selectedNode = selectedNodeId ? nodes.find((node) => node.id === selectedNodeId) : undefined;
  const selectedEdge = selectedEdgeId ? edges.find((edge) => edge.id === selectedEdgeId) : undefined;

  const currentSnapshot = useCallback(
    (): CanvasSnapshot => ({
      projectName,
      nodes: sanitizeNodes(nodes),
      edges: sanitizeEdges(edges),
    }),
    [edges, nodes, projectName],
  );

  const buildProject = useCallback(
    (thumbnail?: string): CanvasProject =>
      normalizeProject({
        ...project,
        name: projectName.trim() || 'Untitled Canvas',
        nodes: sanitizeNodes(nodes),
        edges: sanitizeEdges(edges),
        updatedAt: new Date().toISOString(),
        thumbnail: thumbnail ?? project.thumbnail,
      }),
    [edges, nodes, project.category, project.createdAt, project.deleted, project.favorite, project.id, project.thumbnail, projectName, projectTagsKey],
  );

  const captureThumbnail = useCallback(async () => {
    const target = flowRef.current;
    if (!target) return project.thumbnail;

    try {
      return await toPng(target, {
        backgroundColor: '#f6f4ee',
        cacheBust: true,
        pixelRatio: 0.58,
        width: target.clientWidth,
        height: target.clientHeight,
      });
    } catch {
      return project.thumbnail;
    }
  }, [project.thumbnail]);

  const restoreSnapshot = useCallback((snapshot: CanvasSnapshot) => {
    setProjectName(snapshot.projectName);
    setNodes(sanitizeNodes(snapshot.nodes));
    setEdges(sanitizeEdges(snapshot.edges));
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, []);

  const recordHistory = useCallback(() => {
    setPast((items) => [...items.slice(-79), currentSnapshot()]);
    setFuture([]);
  }, [currentSnapshot]);

  const saveNow = useCallback(
    async (withThumbnail = true) => {
      setSaveState('正在保存');
      const thumbnail = withThumbnail ? await captureThumbnail() : project.thumbnail;
      onSaveProject(buildProject(thumbnail));
      setSaveState('已保存');
      window.setTimeout(() => setSaveState('已自动保存'), 1200);
    },
    [buildProject, captureThumbnail, onSaveProject, project.thumbnail],
  );

  useEffect(() => {
    setSaveState('正在自动保存');
    const timer = window.setTimeout(() => {
      onSaveProject(buildProject());
      setSaveState('已自动保存');
    }, 450);

    return () => window.clearTimeout(timer);
  }, [buildProject, onSaveProject]);

  const undo = useCallback(() => {
    setPast((items) => {
      if (!items.length) return items;
      const previous = items[items.length - 1];
      setFuture((redoItems) => [currentSnapshot(), ...redoItems].slice(0, 80));
      restoreSnapshot(previous);
      return items.slice(0, -1);
    });
  }, [currentSnapshot, restoreSnapshot]);

  const redo = useCallback(() => {
    setFuture((items) => {
      if (!items.length) return items;
      const next = items[0];
      setPast((undoItems) => [...undoItems.slice(-79), currentSnapshot()]);
      restoreSnapshot(next);
      return items.slice(1);
    });
  }, [currentSnapshot, restoreSnapshot]);

  const onNodesChange = useCallback((changes: NodeChange<DesignerNode>[]) => {
    setNodes((current) => applyNodeChanges(changes, current));
  }, []);

  const onEdgesChange = useCallback((changes: EdgeChange<DesignerEdge>[]) => {
    setEdges((current) => applyEdgeChanges(changes, current));
  }, []);

  const onConnect = useCallback(
    (connection: Connection) => {
      recordHistory();
      setEdges((current) => addEdge(createEdge(connection), current));
    },
    [recordHistory],
  );

  const handleSelectionChange = useCallback(({ nodes: selectedNodes, edges: selectedEdges }: OnSelectionChangeParams) => {
    const node = selectedNodes[0] as DesignerNode | undefined;
    const edge = selectedEdges[0] as DesignerEdge | undefined;
    setSelectedNodeId(node?.id ?? null);
    setSelectedEdgeId(node ? null : edge?.id ?? null);
  }, []);

  const selectOnlyNode = useCallback((id: string) => {
    setNodes((current) => current.map((node) => ({ ...node, selected: node.id === id })));
    setEdges((current) => current.map((edge) => ({ ...edge, selected: false })));
    setSelectedNodeId(id);
    setSelectedEdgeId(null);
  }, []);

  const addNodeAt = useCallback(
    (kind: NodeKind, position: { x: number; y: number }, imageSrc?: string) => {
      recordHistory();

      const options: Record<NodeKind, Partial<CanvasNodeData>> = {
        text: { text: 'New thought' },
        image: { imageSrc, title: 'Imported visual' },
        swatch: { color: '#b9a279', colorName: 'Warm neutral' },
        note: {
          body: 'A material cue, motion idea, or visual rule can live here as a longer design note.',
          styleConfig: {
            textSize: 14,
            backgroundColor: '#fffdfa',
            borderColor: '#d7d2c5',
            radius: 18,
            opacity: 1,
          },
        },
        pattern: { title: 'Pattern study', pattern: 'dots', patternColor: '#30322d' },
      };

      const newNode = createNode(kind, position, options[kind]);
      setNodes((current) => [...current.map((node) => ({ ...node, selected: false })), newNode]);
      setEdges((current) => current.map((edge) => ({ ...edge, selected: false })));
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
    },
    [recordHistory],
  );

  const onPaneContextMenu = useCallback(
    (event: MouseEvent | ReactMouseEvent<Element>) => {
      event.preventDefault();
      setEdgeMenu(null);
      setMenu({
        x: event.clientX,
        y: event.clientY,
        flowPosition: screenToFlowPosition({ x: event.clientX, y: event.clientY }),
      });
    },
    [screenToFlowPosition],
  );

  const onEdgeContextMenu = useCallback((event: ReactMouseEvent<Element>, edge: DesignerEdge) => {
    event.preventDefault();
    event.stopPropagation();
    setMenu(null);
    setEdgeMenu({
      x: event.clientX,
      y: event.clientY,
      edgeId: edge.id,
    });
    setSelectedNodeId(null);
    setSelectedEdgeId(edge.id);
    setNodes((current) => current.map((node) => ({ ...node, selected: false })));
    setEdges((current) => current.map((item) => ({ ...item, selected: item.id === edge.id })));
  }, []);

  const handleMenuSelect = useCallback(
    (kind: NodeKind) => {
      if (!menu) return;
      setMenu(null);
      setEdgeMenu(null);

      if (kind === 'image') {
        pendingImagePosition.current = menu.flowPosition;
        fileInputRef.current?.click();
        return;
      }

      addNodeAt(kind, menu.flowPosition);
    },
    [addNodeAt, menu],
  );

  const handleImageSelected = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      const position = pendingImagePosition.current;
      event.target.value = '';
      pendingImagePosition.current = null;
      if (!file || !position) return;

      const reader = new FileReader();
      reader.onload = () => {
        addNodeAt('image', position, String(reader.result));
      };
      reader.readAsDataURL(file);
    },
    [addNodeAt],
  );

  const updateNodeData = useCallback(
    (id: string, patch: Partial<CanvasNodeData>, record = true) => {
      if (record) recordHistory();
      setNodes((current) =>
        current.map((node) =>
          node.id === id
            ? {
                ...node,
                data: {
                  ...node.data,
                  ...patch,
                  styleConfig: {
                    ...node.data.styleConfig,
                    ...(patch.styleConfig ?? {}),
                  },
                },
              }
            : node,
        ),
      );
    },
    [recordHistory],
  );

  const duplicateNode = useCallback(
    (id: string) => {
      const source = nodes.find((node) => node.id === id);
      if (!source) return;
      recordHistory();

      const clone: DesignerNode = {
        ...source,
        id: createId(source.type ?? 'node'),
        selected: true,
        position: {
          x: source.position.x + 34,
          y: source.position.y + 34,
        },
        data: {
          ...source.data,
          styleConfig: { ...source.data.styleConfig },
        },
      };

      setNodes((current) => [...current.map((node) => ({ ...node, selected: false })), clone]);
      setEdges((current) => current.map((edge) => ({ ...edge, selected: false })));
      setSelectedNodeId(clone.id);
      setSelectedEdgeId(null);
    },
    [nodes, recordHistory],
  );

  const deleteNode = useCallback(
    (id: string) => {
      recordHistory();
      setNodes((current) => current.filter((node) => node.id !== id));
      setEdges((current) => current.filter((edge) => edge.source !== id && edge.target !== id));
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
    },
    [recordHistory],
  );

  const deleteSelection = useCallback(() => {
    if (!selectedNodeId && !selectedEdgeId) return;
    recordHistory();

    if (selectedNodeId) {
      setNodes((current) => current.filter((node) => node.id !== selectedNodeId));
      setEdges((current) => current.filter((edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId));
    }

    if (selectedEdgeId) {
      setEdges((current) => current.filter((edge) => edge.id !== selectedEdgeId));
    }

    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setEdgeMenu(null);
  }, [recordHistory, selectedEdgeId, selectedNodeId]);

  const editEdgeLabel = useCallback(
    (edgeId: string) => {
      const edge = edges.find((item) => item.id === edgeId);
      if (!edge) return;

      const label = window.prompt('关系标签', String(edge.label ?? ''));
      setEdgeMenu(null);
      if (label === null) return;

      recordHistory();
      setEdges((current) => current.map((item) => (item.id === edgeId ? { ...item, label } : item)));
    },
    [edges, recordHistory],
  );

  const disconnectEdge = useCallback(
    (edgeId: string) => {
      recordHistory();
      setEdges((current) => current.filter((edge) => edge.id !== edgeId));
      setSelectedEdgeId(null);
      setEdgeMenu(null);
    },
    [recordHistory],
  );

  const updateSelectedNodeStyle = useCallback(
    (patch: Partial<StyleConfig>) => {
      if (!selectedNodeId || !selectedNode) return;
      updateNodeData(selectedNodeId, {
        styleConfig: {
          ...selectedNode.data.styleConfig,
          ...patch,
        },
      });
    },
    [selectedNode, selectedNodeId, updateNodeData],
  );

  const updateSelectedNodeData = useCallback(
    (patch: Partial<CanvasNodeData>) => {
      if (!selectedNodeId) return;
      updateNodeData(selectedNodeId, patch);
    },
    [selectedNodeId, updateNodeData],
  );

  const updateSelectedEdge = useCallback(
    (patch: Partial<DesignerEdge>) => {
      if (!selectedEdgeId) return;
      recordHistory();
      setEdges((current) => current.map((edge) => (edge.id === selectedEdgeId ? { ...edge, ...patch } : edge)));
    },
    [recordHistory, selectedEdgeId],
  );

  const clearCanvas = useCallback(() => {
    if (!nodes.length && !edges.length) return;
    recordHistory();
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setMenu(null);
    setEdgeMenu(null);
  }, [edges.length, nodes.length, recordHistory]);

  const exportPng = useCallback(async () => {
    const target = flowRef.current;
    if (!target) return;

    const dataUrl = await toPng(target, {
      backgroundColor: '#f6f4ee',
      cacheBust: true,
      pixelRatio: 2,
    });
    const link = document.createElement('a');
    link.download = `${projectName.trim() || 'design-relation-canvas'}.png`;
    link.href = dataUrl;
    link.click();
  }, [projectName]);

  const backToLibrary = useCallback(async () => {
    await saveNow(true);
    onBackToLibrary();
  }, [onBackToLibrary, saveNow]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const typing = isTypingTarget(event.target);
      const key = event.key.toLowerCase();

      if ((event.metaKey || event.ctrlKey) && key === 's') {
        event.preventDefault();
        void saveNow(true);
        return;
      }

      if (typing) return;

      if ((event.metaKey || event.ctrlKey) && key === 'z' && event.shiftKey) {
        event.preventDefault();
        redo();
        return;
      }

      if ((event.metaKey || event.ctrlKey) && key === 'z') {
        event.preventDefault();
        undo();
        return;
      }

      if ((event.metaKey || event.ctrlKey) && key === 'y') {
        event.preventDefault();
        redo();
        return;
      }

      if ((event.metaKey || event.ctrlKey) && key === 'd' && selectedNodeId) {
        event.preventDefault();
        duplicateNode(selectedNodeId);
        return;
      }

      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        deleteSelection();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deleteSelection, duplicateNode, redo, saveNow, selectedNodeId, undo]);

  const actions = useMemo(
    () => ({
      beginChange: recordHistory,
      updateNodeData,
      duplicateNode,
      deleteNode,
    }),
    [deleteNode, duplicateNode, recordHistory, updateNodeData],
  );

  return (
    <CanvasActionsContext.Provider value={actions}>
      <div className="relative h-screen w-screen overflow-hidden bg-paper text-ink">
        <input ref={fileInputRef} className="hidden" type="file" accept="image/*" onChange={handleImageSelected} />

        <TopToolbar
          projectName={projectName}
          category={project.category}
          onProjectNameChange={(value) => {
            recordHistory();
            setProjectName(value);
          }}
          onUndo={undo}
          onRedo={redo}
          onSave={() => void saveNow(true)}
          onExport={exportPng}
          onClear={clearCanvas}
          onBack={backToLibrary}
          canUndo={past.length > 0}
          canRedo={future.length > 0}
          saveState={saveState}
        />

        <div ref={flowRef} className="absolute inset-0">
          <ReactFlow
            className="canvas-grid"
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeDragStart={recordHistory}
            onPaneClick={() => {
              setMenu(null);
              setEdgeMenu(null);
            }}
            onPaneContextMenu={onPaneContextMenu}
            onSelectionChange={handleSelectionChange}
            onEdgeContextMenu={onEdgeContextMenu}
            onEdgeDoubleClick={(_, edge) => {
              editEdgeLabel(edge.id);
            }}
            onNodeClick={(_, node) => selectOnlyNode(node.id)}
            onEdgeClick={(_, edge) => {
              setSelectedEdgeId(edge.id);
              setSelectedNodeId(null);
            }}
            fitView
            minZoom={0.15}
            maxZoom={2.8}
            deleteKeyCode={null}
            selectionKeyCode="Shift"
            panOnScroll
            selectionOnDrag
            proOptions={{ hideAttribution: true }}
          />
        </div>

        {menu && <ContextMenu x={menu.x} y={menu.y} onSelect={handleMenuSelect} />}
        {edgeMenu && (
          <EdgeContextMenu
            x={edgeMenu.x}
            y={edgeMenu.y}
            onEditLabel={() => editEdgeLabel(edgeMenu.edgeId)}
            onDisconnect={() => disconnectEdge(edgeMenu.edgeId)}
            onClose={() => setEdgeMenu(null)}
          />
        )}

        <PropertiesPanel
          node={selectedNode}
          edge={selectedNode ? undefined : selectedEdge}
          onNodeStyleChange={updateSelectedNodeStyle}
          onNodeDataChange={updateSelectedNodeData}
          onEdgeChange={updateSelectedEdge}
        />
      </div>
    </CanvasActionsContext.Provider>
  );
}

function CanvasRoute(props: CanvasAppProps) {
  return (
    <ReactFlowProvider>
      <CanvasApp {...props} />
    </ReactFlowProvider>
  );
}

export default function App() {
  const [projects, setProjects] = useState<CanvasProject[]>(() => readProjects());
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  useEffect(() => {
    writeProjects(projects);
  }, [projects]);

  const upsertProject = useCallback((project: CanvasProject) => {
    setProjects((current) => {
      const normalized = normalizeProject(project);
      const exists = current.some((item) => item.id === normalized.id);
      return exists ? current.map((item) => (item.id === normalized.id ? normalized : item)) : [normalized, ...current];
    });
  }, []);

  const createProject = useCallback((input: { name: string; category: ProjectCategory; tags: string[] }) => {
    const now = new Date().toISOString();
    const project = normalizeProject({
      id: createId('project'),
      name: input.name,
      category: input.category,
      tags: input.tags,
      nodes: [],
      edges: [],
      createdAt: now,
      updatedAt: now,
      lastOpenedAt: now,
    });

    setProjects((current) => [project, ...current]);
    setActiveProjectId(project.id);
  }, []);

  const openProject = useCallback((id: string) => {
    const now = new Date().toISOString();
    setProjects((current) => current.map((project) => (project.id === id ? { ...project, lastOpenedAt: now } : project)));
    setActiveProjectId(id);
  }, []);

  const renameProject = useCallback((id: string, name: string) => {
    setProjects((current) => current.map((project) => (project.id === id ? { ...project, name, updatedAt: new Date().toISOString() } : project)));
  }, []);

  const duplicateProject = useCallback((id: string) => {
    setProjects((current) => {
      const source = current.find((project) => project.id === id);
      if (!source) return current;
      const now = new Date().toISOString();
      const nodeIdMap = new Map<string, string>();
      const nodes = sanitizeNodes(source.nodes).map((node) => {
        const nextId = createId(node.type ?? 'node');
        nodeIdMap.set(node.id, nextId);
        return { ...node, id: nextId };
      });
      const edges = sanitizeEdges(source.edges).map((edge) => ({
        ...edge,
        id: createId('edge'),
        source: nodeIdMap.get(edge.source) ?? edge.source,
        target: nodeIdMap.get(edge.target) ?? edge.target,
      }));
      const copy = normalizeProject({
        ...source,
        id: createId('project'),
        name: `${source.name} Copy`,
        nodes,
        edges,
        createdAt: now,
        updatedAt: now,
        lastOpenedAt: now,
        deleted: false,
      });
      return [copy, ...current];
    });
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects((current) => {
      const source = current.find((project) => project.id === id);
      if (source?.deleted) return current.filter((project) => project.id !== id);

      return current.map((project) =>
        project.id === id
          ? {
              ...project,
              deleted: true,
              favorite: false,
              updatedAt: new Date().toISOString(),
            }
          : project,
      );
    });
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === id ? { ...project, favorite: !project.favorite, updatedAt: new Date().toISOString() } : project,
      ),
    );
  }, []);

  const activeProject = activeProjectId ? projects.find((project) => project.id === activeProjectId) : undefined;

  if (activeProject) {
    return <CanvasRoute project={activeProject} onSaveProject={upsertProject} onBackToLibrary={() => setActiveProjectId(null)} />;
  }

  return (
    <ProjectLibrary
      projects={projects}
      onCreateProject={createProject}
      onOpenProject={openProject}
      onRenameProject={renameProject}
      onDuplicateProject={duplicateProject}
      onDeleteProject={deleteProject}
      onToggleFavorite={toggleFavorite}
    />
  );
}
