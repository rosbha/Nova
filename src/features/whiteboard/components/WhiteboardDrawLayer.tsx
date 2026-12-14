import { useRef, useState } from "react";
import { useReactFlow, useViewport } from "@xyflow/react";
import type {
  StrokePoint,
  WhiteboardStroke,
  WhiteboardToolMode,
} from "../types/whiteboard";

interface WhiteboardDrawLayerProps {
  mode: WhiteboardToolMode;
  strokes: WhiteboardStroke[];
  strokeColor: string;
  strokeWidth: number;
  onCommitStroke: (stroke: WhiteboardStroke) => void;
  onEraseStrokes: (idsToRemove: Set<string>, isGestureStart: boolean) => void;
}

function buildSmoothSvgPath(points: StrokePoint[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x} ${p.y} L ${p.x + 0.01} ${p.y + 0.01}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x} ${points[i].y} ${midX} ${midY}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

function distanceToSegmentSq(p: StrokePoint, a: StrokePoint, b: StrokePoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (dx === 0 && dy === 0) {
    return (p.x - a.x) ** 2 + (p.y - a.y) ** 2;
  }
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  const projX = a.x + t * dx;
  const projY = a.y + t * dy;
  return (p.x - projX) ** 2 + (p.y - projY) ** 2;
}

function isPointNearStroke(point: StrokePoint, stroke: WhiteboardStroke, radius: number): boolean {
  const thresholdSq = (radius + stroke.width / 2) ** 2;
  const pts = stroke.points;
  if (pts.length === 0) return false;
  if (pts.length === 1) {
    return (point.x - pts[0].x) ** 2 + (point.y - pts[0].y) ** 2 <= thresholdSq;
  }
  for (let i = 0; i < pts.length - 1; i++) {
    if (distanceToSegmentSq(point, pts[i], pts[i + 1]) <= thresholdSq) {
      return true;
    }
  }
  return false;
}

export function WhiteboardDrawLayer({
  mode,
  strokes,
  strokeColor,
  strokeWidth,
  onCommitStroke,
  onEraseStrokes,
}: WhiteboardDrawLayerProps) {
  const viewport = useViewport();
  const { screenToFlowPosition } = useReactFlow();

  const [draftPoints, setDraftPoints] = useState<StrokePoint[] | null>(null);
  const isDrawingRef = useRef(false);
  const isErasingRef = useRef(false);
  const eraseSnapshotTakenRef = useRef(false);

  const isInteractive = mode === "draw" || mode === "erase";

  function eraseAtPoint(flowPoint: StrokePoint) {
    const radius = 14 / Math.max(viewport.zoom, 0.25);
    const hits = new Set<string>();
    for (const stroke of strokes) {
      if (isPointNearStroke(flowPoint, stroke, radius)) {
        hits.add(stroke.id);
      }
    }
    if (hits.size > 0) {
      onEraseStrokes(hits, !eraseSnapshotTakenRef.current);
      eraseSnapshotTakenRef.current = true;
    }
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (!isInteractive || e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);

    const flowPoint = screenToFlowPosition({ x: e.clientX, y: e.clientY });

    if (mode === "draw") {
      isDrawingRef.current = true;
      setDraftPoints([flowPoint]);
    } else if (mode === "erase") {
      isErasingRef.current = true;
      eraseSnapshotTakenRef.current = false;
      eraseAtPoint(flowPoint);
    }
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!isInteractive) return;
    const flowPoint = screenToFlowPosition({ x: e.clientX, y: e.clientY });

    if (mode === "draw" && isDrawingRef.current) {
      setDraftPoints((prev) => {
        if (!prev) return [flowPoint];
        const last = prev[prev.length - 1];
        const distSq = (flowPoint.x - last.x) ** 2 + (flowPoint.y - last.y) ** 2;
        if (distSq < 2) return prev;
        return [...prev, flowPoint];
      });
    } else if (mode === "erase" && isErasingRef.current) {
      eraseAtPoint(flowPoint);
    }
  }

  function handlePointerUp(e: React.PointerEvent<SVGSVGElement>) {
    if (mode === "draw" && isDrawingRef.current) {
      isDrawingRef.current = false;
      if (draftPoints && draftPoints.length > 0) {
        onCommitStroke({
          id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          points: draftPoints,
          color: strokeColor,
          width: strokeWidth,
        });
      }
      setDraftPoints(null);
    }
    if (mode === "erase" && isErasingRef.current) {
      isErasingRef.current = false;
      eraseSnapshotTakenRef.current = false;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  return (
    <svg
      className={`wb-draw-layer mode-${mode}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <g transform={`translate(${viewport.x} ${viewport.y}) scale(${viewport.zoom})`}>
        {strokes.map((stroke) => (
          <path
            key={stroke.id}
            d={buildSmoothSvgPath(stroke.points)}
            fill="none"
            stroke={stroke.color}
            strokeWidth={stroke.width}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        {draftPoints && draftPoints.length > 0 && (
          <path
            d={buildSmoothSvgPath(draftPoints)}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </g>
    </svg>
  );
}
