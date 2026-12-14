import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  addEdge,
  Background,
  BackgroundVariant,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type EdgeTypes,
  type NodeTypes,
  type OnEdgesChange,
  type OnNodesChange,
  type Viewport,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useAutosave } from "../../editor/hooks/useAutosave";
import { useWhiteboardStore } from "../stores/useWhiteboardStore";
import { useWhiteboardHistory } from "../hooks/useWhiteboardHistory";
import {
  type LabeledEdgeData,
  type NovaWhiteboardEdge,
  type NovaWhiteboardNode,
  type ShapeKind,
  type WhiteboardNodeType,
  type WhiteboardScene,
  type WhiteboardStroke,
  type WhiteboardToolMode,
} from "../types/whiteboard";
import { TextNode } from "../nodes/TextNode";
import { StickyNoteNode } from "../nodes/StickyNoteNode";
import { ShapeNode } from "../nodes/ShapeNode";
import { DocumentLinkNode } from "../nodes/DocumentLinkNode";
import { MarkdownLinkNode } from "../nodes/MarkdownLinkNode";
import { GroupNode } from "../nodes/GroupNode";
import { ImageNode } from "../nodes/ImageNode";
import { LabeledEdge } from "../edges/LabeledEdge";
import { WhiteboardHeader } from "./WhiteboardHeader";
import { WhiteboardToolbar } from "./WhiteboardToolbar";
import { WhiteboardInspector } from "./WhiteboardInspector";
import { WhiteboardDrawLayer } from "./WhiteboardDrawLayer";

interface WhiteboardPageProps {
  whiteboardId: number;
  initialTitle: string;
  lastEdited: string;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onBackToDashboard: () => void;
  onDeleteBoard: (id: number) => void;
  onNotify: (message: string) => void;
}

const nodeTypes: NodeTypes = {
  textNode: TextNode,
  stickyNode: StickyNoteNode,
  shapeNode: ShapeNode,
  documentLinkNode: DocumentLinkNode,
  markdownLinkNode: MarkdownLinkNode,
  groupNode: GroupNode,
  imageNode: ImageNode,
};

const edgeTypes: EdgeTypes = {
  labeledEdge: LabeledEdge,
};

function WhiteboardCanvasInner({
  whiteboardId,
  initialTitle,
  lastEdited,
  sidebarOpen,
  onToggleSidebar,
  onBackToDashboard,
  onDeleteBoard,
  onNotify,
}: WhiteboardPageProps) {
  const loadScene = useWhiteboardStore((s) => s.loadScene);
  const saveScene = useWhiteboardStore((s) => s.saveScene);

  const [title, setTitle] = useState(initialTitle);
  const [nodes, setNodes, applyNodesChange] = useNodesState<NovaWhiteboardNode>([]);
  const [edges, setEdges, applyEdgesChange] = useEdgesState<NovaWhiteboardEdge>([]);
  const [strokes, setStrokes] = useState<WhiteboardStroke[]>([]);
  const [toolMode, setToolMode] = useState<WhiteboardToolMode>("select");
  const [strokeColor, setStrokeColor] = useState("#111111");
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [viewport, setViewport] = useState<Viewport>({ x: 40, y: 40, zoom: 1 });
  const [loading, setLoading] = useState(true);

  const isHydratingRef = useRef(true);
  const titleRef = useRef(title);
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);
  const strokesRef = useRef(strokes);
  const viewportRef = useRef(viewport);

  titleRef.current = title;
  nodesRef.current = nodes;
  edgesRef.current = edges;
  strokesRef.current = strokes;
  viewportRef.current = viewport;

  const { zoomIn, zoomOut, fitView, setViewport: setFlowViewport, screenToFlowPosition } =
    useReactFlow();

  const history = useWhiteboardHistory();
  const { reset: resetHistory } = history;

  const handleSave = useCallback(
    async (scene: WhiteboardScene) => {
      await saveScene(scene);
    },
    [saveScene]
  );

  const {
    status: saveStatus,
    scheduleSave,
    flushSave,
    reset: resetAutosave,
  } = useAutosave({
    onSave: handleSave,
    debounceMs: 500,
  });

  const queuePersist = useCallback(
    (
      nextNodes: NovaWhiteboardNode[] = nodesRef.current,
      nextEdges: NovaWhiteboardEdge[] = edgesRef.current,
      nextTitle: string = titleRef.current,
      nextViewport: Viewport = viewportRef.current,
      nextStrokes: WhiteboardStroke[] = strokesRef.current
    ) => {
      if (isHydratingRef.current) return;
      scheduleSave({
        version: 1,
        id: whiteboardId,
        title: nextTitle,
        nodes: nextNodes,
        edges: nextEdges,
        strokes: nextStrokes,
        viewport: nextViewport,
        updatedAt: new Date().toISOString(),
      });
    },
    [scheduleSave, whiteboardId]
  );

  // Load persisted or seeded scene
  useEffect(() => {
    let cancelled = false;

    async function load() {
      await flushSave();
      if (cancelled) return;

      setLoading(true);
      isHydratingRef.current = true;
      resetHistory();

      const scene = await loadScene(whiteboardId);
      if (cancelled) return;

      setTitle(scene.title);
      titleRef.current = scene.title;
      setNodes(scene.nodes);
      setEdges(scene.edges);
      setStrokes(scene.strokes ?? []);
      strokesRef.current = scene.strokes ?? [];
      setViewport(scene.viewport);
      void setFlowViewport(scene.viewport);
      resetAutosave(scene.updatedAt);

      isHydratingRef.current = false;
      setLoading(false);
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [whiteboardId, loadScene, flushSave, resetAutosave, setNodes, setEdges, setFlowViewport, resetHistory]);

  useEffect(() => {
    return () => {
      void flushSave();
    };
  }, [flushSave]);

  const selectedNode = useMemo(() => {
    const selected = nodes.filter((n) => n.selected);
    return selected.length === 1 ? selected[0] : null;
  }, [nodes]);

  const selectedEdge = useMemo(() => {
    const selected = edges.filter((e) => e.selected);
    return selected.length === 1 ? selected[0] : null;
  }, [edges]);

  const hasSelection = useMemo(
    () => nodes.some((n) => n.selected) || edges.some((e) => e.selected),
    [nodes, edges]
  );

  const onNodesChange: OnNodesChange<NovaWhiteboardNode> = useCallback(
    (changes) => {
      const list = Array.isArray(changes) ? changes : [];
      const meaningful = list.length === 0 || list.some((c: { type?: string }) => c.type !== "select");
      if (list.some((c: { type?: string }) => c.type === "remove")) {
        history.pushSnapshot(nodesRef.current, edgesRef.current);
      }
      applyNodesChange(changes);
      if (meaningful) {
        queueMicrotask(() => queuePersist());
      }
    },
    [applyNodesChange, history, queuePersist]
  );

  const onEdgesChange: OnEdgesChange<NovaWhiteboardEdge> = useCallback(
    (changes) => {
      const list = Array.isArray(changes) ? changes : [];
      const meaningful = list.length === 0 || list.some((c: { type?: string }) => c.type !== "select");
      if (list.some((c: { type?: string }) => c.type === "remove")) {
        history.pushSnapshot(nodesRef.current, edgesRef.current);
      }
      applyEdgesChange(changes);
      if (meaningful) {
        queueMicrotask(() => queuePersist());
      }
    },
    [applyEdgesChange, history, queuePersist]
  );

  const onNodeDragStart = useCallback(() => {
    history.pushSnapshot(nodesRef.current, edgesRef.current);
  }, [history]);

  const onConnect = useCallback(
    (connection: Connection) => {
      history.pushSnapshot(nodesRef.current, edgesRef.current);
      setEdges((eds) => {
        const next = addEdge(
          {
            ...connection,
            type: "labeledEdge",
            markerEnd: { type: MarkerType.ArrowClosed, color: "#3d3629" },
            data: { directed: true, lineStyle: "solid" },
          },
          eds
        );
        queuePersist(nodesRef.current, next);
        return next;
      });
    },
    [history, setEdges, queuePersist]
  );

  function handleAddNode(type: WhiteboardNodeType, shape: ShapeKind = "rounded") {
    history.pushSnapshot(nodesRef.current, edgesRef.current);

    const position = screenToFlowPosition({
      x: window.innerWidth * 0.55,
      y: window.innerHeight * 0.45,
    });

    const id = `node-${Date.now()}`;
    let newNode: NovaWhiteboardNode;

    switch (type) {
      case "textNode":
        newNode = {
          id,
          type,
          position,
          data: { label: "New Note", body: "Write your idea here…" },
        };
        break;
      case "stickyNode":
        newNode = {
          id,
          type,
          position,
          data: { text: "Quick sticky note", tone: "yellow" },
        };
        break;
      case "shapeNode":
        newNode = {
          id,
          type,
          position,
          style: {
            width: shape === "circle" || shape === "diamond" ? 130 : 160,
            height: shape === "circle" || shape === "diamond" ? 130 : 76,
          },
          data: { label: "Node", shape, tone: "yellow" },
        };
        break;
      case "documentLinkNode":
        newNode = {
          id,
          type,
          position,
          data: {
            title: "Linked Document",
            collection: "Architecture",
            summary: "Select a document in the inspector.",
          },
        };
        break;
      case "markdownLinkNode":
        newNode = {
          id,
          type,
          position,
          data: {
            title: "Linked Markdown",
            collection: "Research",
            summary: "Select a Markdown note in the inspector.",
          },
        };
        break;
      case "groupNode":
        newNode = {
          id,
          type,
          position,
          style: { width: 360, height: 240 },
          data: { title: "New Group" },
        };
        break;
      case "imageNode":
        newNode = {
          id,
          type,
          position,
          data: { src: "", caption: "Image card" },
        };
        break;
    }

    setNodes((nds) => {
      const next = [...nds, newNode];
      queuePersist(next, edgesRef.current);
      return next;
    });
  }

  function handleUpdateNodeData(nodeId: string, patch: Record<string, unknown>) {
    setNodes((nds) => {
      const next = nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...patch } } : node
      );
      queuePersist(next, edgesRef.current);
      return next;
    });
  }

  function handleUpdateEdgeData(edgeId: string, patch: Partial<LabeledEdgeData>) {
    setEdges((eds) => {
      const next = eds.map((edge) => {
        if (edge.id !== edgeId) return edge;
        const nextData: LabeledEdgeData = { ...(edge.data ?? {}), ...patch };
        const directed = nextData.directed !== false;
        return {
          ...edge,
          data: nextData,
          markerEnd: directed
            ? { type: MarkerType.ArrowClosed, color: "#3d3629" }
            : undefined,
        };
      });
      queuePersist(nodesRef.current, next);
      return next;
    });
  }

  const handleDuplicateSelected = useCallback(() => {
    const selectedNodes = nodesRef.current.filter((n) => n.selected);
    if (selectedNodes.length === 0) return;

    history.pushSnapshot(nodesRef.current, edgesRef.current);

    const clones: NovaWhiteboardNode[] = selectedNodes.map((node, index) => ({
      ...node,
      id: `node-${Date.now()}-${index}`,
      selected: false,
      position: {
        x: node.position.x + 36,
        y: node.position.y + 36,
      },
      data: { ...node.data },
    }));

    setNodes((nds) => {
      const next = [...nds, ...clones];
      queuePersist(next, edgesRef.current);
      return next;
    });
    onNotify(`Duplicated ${clones.length} node${clones.length > 1 ? "s" : ""}`);
  }, [history, onNotify, queuePersist, setNodes]);

  const handleDeleteSelected = useCallback(() => {
    history.pushSnapshot(nodesRef.current, edgesRef.current);

    const selectedNodeIds = new Set(
      nodesRef.current.filter((n) => n.selected).map((n) => n.id)
    );
    const nextNodes = nodesRef.current.filter((n) => !n.selected);
    const nextEdges = edgesRef.current.filter(
      (e) => !e.selected && !selectedNodeIds.has(e.source) && !selectedNodeIds.has(e.target)
    );

    setNodes(nextNodes);
    setEdges(nextEdges);
    queuePersist(nextNodes, nextEdges);
  }, [history, queuePersist, setEdges, setNodes]);

  const handleUndo = useCallback(() => {
    const snapshot = history.undo(nodesRef.current, edgesRef.current, strokesRef.current);
    if (!snapshot) return;
    setNodes(snapshot.nodes);
    setEdges(snapshot.edges);
    setStrokes(snapshot.strokes);
    queuePersist(snapshot.nodes, snapshot.edges, titleRef.current, viewportRef.current, snapshot.strokes);
  }, [history, queuePersist, setEdges, setNodes]);

  const handleRedo = useCallback(() => {
    const snapshot = history.redo(nodesRef.current, edgesRef.current, strokesRef.current);
    if (!snapshot) return;
    setNodes(snapshot.nodes);
    setEdges(snapshot.edges);
    setStrokes(snapshot.strokes);
    queuePersist(snapshot.nodes, snapshot.edges, titleRef.current, viewportRef.current, snapshot.strokes);
  }, [history, queuePersist, setEdges, setNodes]);

  function handleCommitStroke(stroke: WhiteboardStroke) {
    history.pushSnapshot(nodesRef.current, edgesRef.current, strokesRef.current);
    const nextStrokes = [...strokesRef.current, stroke];
    setStrokes(nextStrokes);
    strokesRef.current = nextStrokes;
    queuePersist(nodesRef.current, edgesRef.current, titleRef.current, viewportRef.current, nextStrokes);
  }

  function handleEraseStrokes(idsToRemove: Set<string>, isGestureStart: boolean) {
    if (isGestureStart) {
      history.pushSnapshot(nodesRef.current, edgesRef.current, strokesRef.current);
    }
    const nextStrokes = strokesRef.current.filter((s) => !idsToRemove.has(s.id));
    setStrokes(nextStrokes);
    strokesRef.current = nextStrokes;
    queuePersist(nodesRef.current, edgesRef.current, titleRef.current, viewportRef.current, nextStrokes);
  }

  function handleClearDrawings() {
    if (strokesRef.current.length === 0) return;
    history.pushSnapshot(nodesRef.current, edgesRef.current, strokesRef.current);
    setStrokes([]);
    strokesRef.current = [];
    queuePersist(nodesRef.current, edgesRef.current, titleRef.current, viewportRef.current, []);
    onNotify("Cleared all drawings");
  }

  // Keyboard shortcuts for Undo / Redo / Duplicate
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        handleDuplicateSelected();
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        const key = e.key.toLowerCase();
        if (key === "v") setToolMode("select");
        if (key === "p") setToolMode("draw");
        if (key === "e") setToolMode("erase");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleDuplicateSelected, handleRedo, handleUndo]);

  function handleMoveEnd(_event: unknown, nextViewport: Viewport) {
    setViewport(nextViewport);
    viewportRef.current = nextViewport;
    queuePersist(nodesRef.current, edgesRef.current, titleRef.current, nextViewport);
  }

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    titleRef.current = nextTitle;
    queuePersist(nodesRef.current, edgesRef.current, nextTitle, viewportRef.current);
  }

  async function handleBack() {
    await flushSave();
    onBackToDashboard();
  }

  return (
    <div className="wb-page">
      <WhiteboardHeader
        title={title}
        lastEdited={lastEdited}
        saveStatus={saveStatus}
        zoomPercent={Math.round(viewport.zoom * 100)}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        sidebarOpen={sidebarOpen}
        onTitleChange={handleTitleChange}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onToggleSidebar={onToggleSidebar}
        onBack={() => void handleBack()}
        onDeleteBoard={() => onDeleteBoard(whiteboardId)}
      />

      <div className="wb-canvas-wrap">
        {loading ? (
          <div className="editor-loading">Loading whiteboard…</div>
        ) : (
          <>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeDragStart={onNodeDragStart}
              onConnect={onConnect}
              onMoveEnd={handleMoveEnd}
              defaultViewport={viewport}
              deleteKeyCode={["Backspace", "Delete"]}
              multiSelectionKeyCode={["Shift", "Control", "Meta"]}
              selectionOnDrag
              panOnDrag={[1, 2]}
              proOptions={{ hideAttribution: true }}
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={22}
                size={1.2}
                color="#5c534338"
              />
              <WhiteboardDrawLayer
                mode={toolMode}
                strokes={strokes}
                strokeColor={strokeColor}
                strokeWidth={strokeWidth}
                onCommitStroke={handleCommitStroke}
                onEraseStrokes={handleEraseStrokes}
              />
            </ReactFlow>

            <WhiteboardInspector
              selectedNode={selectedNode}
              selectedEdge={selectedEdge}
              onUpdateNodeData={handleUpdateNodeData}
              onUpdateEdgeData={handleUpdateEdgeData}
              onDuplicateNode={handleDuplicateSelected}
              onDeleteSelected={handleDeleteSelected}
            />

            <WhiteboardToolbar
              toolMode={toolMode}
              strokeColor={strokeColor}
              strokeWidth={strokeWidth}
              hasStrokes={strokes.length > 0}
              hasSelection={hasSelection}
              onChangeToolMode={setToolMode}
              onChangeStrokeColor={setStrokeColor}
              onChangeStrokeWidth={setStrokeWidth}
              onClearDrawings={handleClearDrawings}
              onAddNode={handleAddNode}
              onDuplicateSelected={handleDuplicateSelected}
              onDeleteSelected={handleDeleteSelected}
              onZoomIn={() => void zoomIn({ duration: 150 })}
              onZoomOut={() => void zoomOut({ duration: 150 })}
              onFitView={() => void fitView({ duration: 220, padding: 0.18 })}
            />
          </>
        )}
      </div>
    </div>
  );
}

export function WhiteboardPage(props: WhiteboardPageProps) {
  return (
    <ReactFlowProvider>
      <WhiteboardCanvasInner key={props.whiteboardId} {...props} />
    </ReactFlowProvider>
  );
}
