import { useCallback, useRef, useState } from "react";
import type {
  NovaWhiteboardEdge,
  NovaWhiteboardNode,
  WhiteboardStroke,
} from "../types/whiteboard";

interface HistorySnapshot {
  nodes: NovaWhiteboardNode[];
  edges: NovaWhiteboardEdge[];
  strokes: WhiteboardStroke[];
}

const MAX_HISTORY = 40;

export function useWhiteboardHistory() {
  const pastRef = useRef<HistorySnapshot[]>([]);
  const futureRef = useRef<HistorySnapshot[]>([]);
  const [counts, setCounts] = useState({ past: 0, future: 0 });

  const syncCounts = useCallback(() => {
    setCounts({ past: pastRef.current.length, future: futureRef.current.length });
  }, []);

  const pushSnapshot = useCallback(
    (
      nodes: NovaWhiteboardNode[],
      edges: NovaWhiteboardEdge[],
      strokes: WhiteboardStroke[] = []
    ) => {
      pastRef.current = [
        ...pastRef.current.slice(-(MAX_HISTORY - 1)),
        {
          nodes: structuredClone(nodes),
          edges: structuredClone(edges),
          strokes: structuredClone(strokes),
        },
      ];
      futureRef.current = [];
      syncCounts();
    },
    [syncCounts]
  );

  const undo = useCallback(
    (
      currentNodes: NovaWhiteboardNode[],
      currentEdges: NovaWhiteboardEdge[],
      currentStrokes: WhiteboardStroke[] = []
    ) => {
      const previous = pastRef.current.pop();
      if (!previous) return null;

      futureRef.current.push({
        nodes: structuredClone(currentNodes),
        edges: structuredClone(currentEdges),
        strokes: structuredClone(currentStrokes),
      });
      syncCounts();
      return previous;
    },
    [syncCounts]
  );

  const redo = useCallback(
    (
      currentNodes: NovaWhiteboardNode[],
      currentEdges: NovaWhiteboardEdge[],
      currentStrokes: WhiteboardStroke[] = []
    ) => {
      const next = futureRef.current.pop();
      if (!next) return null;

      pastRef.current.push({
        nodes: structuredClone(currentNodes),
        edges: structuredClone(currentEdges),
        strokes: structuredClone(currentStrokes),
      });
      syncCounts();
      return next;
    },
    [syncCounts]
  );

  const reset = useCallback(() => {
    pastRef.current = [];
    futureRef.current = [];
    syncCounts();
  }, [syncCounts]);

  return {
    canUndo: counts.past > 0,
    canRedo: counts.future > 0,
    pushSnapshot,
    undo,
    redo,
    reset,
  };
}
