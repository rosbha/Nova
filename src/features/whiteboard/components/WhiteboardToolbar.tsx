import { useState } from "react";
import {
  BoxSelect,
  Circle,
  Copy,
  Diamond,
  Eraser,
  FileCode,
  FileText,
  Hexagon,
  Image as ImageIcon,
  Maximize2,
  MousePointer2,
  Pencil,
  Shapes,
  Square,
  StickyNote,
  Trash2,
  Type,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { ShapeKind, WhiteboardNodeType, WhiteboardToolMode } from "../types/whiteboard";

interface WhiteboardToolbarProps {
  toolMode: WhiteboardToolMode;
  strokeColor: string;
  strokeWidth: number;
  hasStrokes: boolean;
  hasSelection: boolean;
  onChangeToolMode: (mode: WhiteboardToolMode) => void;
  onChangeStrokeColor: (color: string) => void;
  onChangeStrokeWidth: (width: number) => void;
  onClearDrawings: () => void;
  onAddNode: (type: WhiteboardNodeType, shape?: ShapeKind) => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
}

const SHAPE_MENU: { shape: ShapeKind; label: string; icon: typeof Square }[] = [
  { shape: "rounded", label: "Rounded", icon: Square },
  { shape: "rectangle", label: "Rectangle", icon: Square },
  { shape: "pill", label: "Pill", icon: Square },
  { shape: "diamond", label: "Diamond", icon: Diamond },
  { shape: "circle", label: "Circle", icon: Circle },
  { shape: "hexagon", label: "Hexagon", icon: Hexagon },
];

const DRAW_COLORS = [
  { value: "#111111", label: "Ink Black" },
  { value: "#5c5343", label: "Warm Brown" },
  { value: "#dc2626", label: "Crimson" },
  { value: "#d97706", label: "Amber" },
  { value: "#16a34a", label: "Emerald" },
  { value: "#2563eb", label: "Cobalt" },
  { value: "#7c3aed", label: "Violet" },
];

const STROKE_WIDTHS = [
  { value: 2, label: "Thin (2px)" },
  { value: 4, label: "Medium (4px)" },
  { value: 8, label: "Thick (8px)" },
  { value: 14, label: "Marker (14px)" },
];

export function WhiteboardToolbar({
  toolMode,
  strokeColor,
  strokeWidth,
  hasStrokes,
  hasSelection,
  onChangeToolMode,
  onChangeStrokeColor,
  onChangeStrokeWidth,
  onClearDrawings,
  onAddNode,
  onDuplicateSelected,
  onDeleteSelected,
  onZoomIn,
  onZoomOut,
  onFitView,
}: WhiteboardToolbarProps) {
  const [shapesOpen, setShapesOpen] = useState(false);

  return (
    <div className="wb-toolbar-anchor">
      {(toolMode === "draw" || toolMode === "erase") && (
        <div className="wb-draw-controls" role="region" aria-label="Drawing options">
          {toolMode === "draw" && (
            <>
              <div className="wb-draw-colors">
                {DRAW_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    className={`wb-swatch ${strokeColor === c.value ? "is-active" : ""}`}
                    style={{ background: c.value }}
                    title={c.label}
                    onClick={() => onChangeStrokeColor(c.value)}
                  />
                ))}
              </div>
              <div className="wb-tool-divider" />
              <div className="wb-draw-widths">
                {STROKE_WIDTHS.map((w) => (
                  <button
                    key={w.value}
                    type="button"
                    className={`wb-width-btn ${strokeWidth === w.value ? "is-active" : ""}`}
                    title={w.label}
                    onClick={() => onChangeStrokeWidth(w.value)}
                  >
                    <span
                      className="wb-width-dot"
                      style={{
                        width: Math.min(14, Math.max(4, w.value)),
                        height: Math.min(14, Math.max(4, w.value)),
                        background: strokeColor,
                      }}
                    />
                  </button>
                ))}
              </div>
            </>
          )}
          {toolMode === "erase" && (
            <span className="wb-erase-hint">Click or drag over any stroke to erase</span>
          )}
          {hasStrokes && (
            <>
              <div className="wb-tool-divider" />
              <button
                type="button"
                className="wb-tool-btn is-danger"
                onClick={onClearDrawings}
                title="Clear all drawings"
              >
                <Trash2 size={13} />
                <span>Clear ink</span>
              </button>
            </>
          )}
        </div>
      )}

      {shapesOpen && (
        <div className="wb-shape-picker" role="menu" aria-label="Choose shape">
          {SHAPE_MENU.map(({ shape, label, icon: Icon }) => (
            <button
              key={shape}
              type="button"
              className="wb-shape-option"
              onClick={() => {
                onChangeToolMode("select");
                onAddNode("shapeNode", shape);
                setShapesOpen(false);
              }}
            >
              <Icon size={14} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="wb-floating-toolbar" role="toolbar" aria-label="Whiteboard tools">
        <button
          type="button"
          className={`wb-tool-btn ${toolMode === "select" ? "is-active" : ""}`}
          onClick={() => onChangeToolMode("select")}
          title="Select & move (V)"
        >
          <MousePointer2 size={15} />
        </button>
        <button
          type="button"
          className={`wb-tool-btn ${toolMode === "draw" ? "is-active" : ""}`}
          onClick={() => {
            setShapesOpen(false);
            onChangeToolMode(toolMode === "draw" ? "select" : "draw");
          }}
          title="Draw freehand (P)"
        >
          <Pencil size={15} />
          <span>Draw</span>
        </button>
        <button
          type="button"
          className={`wb-tool-btn ${toolMode === "erase" ? "is-active" : ""}`}
          onClick={() => {
            setShapesOpen(false);
            onChangeToolMode(toolMode === "erase" ? "select" : "erase");
          }}
          title="Eraser (E)"
        >
          <Eraser size={15} />
          <span>Erase</span>
        </button>

        <div className="wb-tool-divider" />

        <button
          type="button"
          className="wb-tool-btn"
          onClick={() => {
            onChangeToolMode("select");
            onAddNode("textNode");
          }}
          title="Add text node"
        >
          <Type size={15} />
          <span>Text</span>
        </button>
        <button
          type="button"
          className="wb-tool-btn"
          onClick={() => {
            onChangeToolMode("select");
            onAddNode("stickyNode");
          }}
          title="Add sticky note"
        >
          <StickyNote size={15} />
          <span>Sticky</span>
        </button>
        <button
          type="button"
          className={`wb-tool-btn ${shapesOpen ? "is-active" : ""}`}
          onClick={() => setShapesOpen((prev) => !prev)}
          title="Add shape"
        >
          <Shapes size={15} />
          <span>Shape</span>
        </button>
        <button
          type="button"
          className="wb-tool-btn"
          onClick={() => {
            onChangeToolMode("select");
            onAddNode("documentLinkNode");
          }}
          title="Add document link"
        >
          <FileText size={15} />
          <span>Doc</span>
        </button>
        <button
          type="button"
          className="wb-tool-btn"
          onClick={() => {
            onChangeToolMode("select");
            onAddNode("markdownLinkNode");
          }}
          title="Add Markdown document link"
        >
          <FileCode size={15} />
          <span>Markdown</span>
        </button>
        <button
          type="button"
          className="wb-tool-btn"
          onClick={() => {
            onChangeToolMode("select");
            onAddNode("groupNode");
          }}
          title="Add group container"
        >
          <BoxSelect size={15} />
          <span>Group</span>
        </button>
        <button
          type="button"
          className="wb-tool-btn"
          onClick={() => {
            onChangeToolMode("select");
            onAddNode("imageNode");
          }}
          title="Add image node"
        >
          <ImageIcon size={15} />
          <span>Image</span>
        </button>

        {hasSelection && (
          <>
            <div className="wb-tool-divider" />
            <button
              type="button"
              className="wb-tool-btn"
              onClick={onDuplicateSelected}
              title="Duplicate selection"
            >
              <Copy size={15} />
            </button>
            <button
              type="button"
              className="wb-tool-btn is-danger"
              onClick={onDeleteSelected}
              title="Delete selection"
            >
              <Trash2 size={15} />
            </button>
          </>
        )}

        <div className="wb-tool-divider" />

        <button
          type="button"
          className="wb-tool-btn"
          onClick={onZoomOut}
          title="Zoom out"
        >
          <ZoomOut size={15} />
        </button>
        <button
          type="button"
          className="wb-tool-btn"
          onClick={onZoomIn}
          title="Zoom in"
        >
          <ZoomIn size={15} />
        </button>
        <button
          type="button"
          className="wb-tool-btn"
          onClick={onFitView}
          title="Fit view"
        >
          <Maximize2 size={15} />
        </button>
      </div>
    </div>
  );
}
