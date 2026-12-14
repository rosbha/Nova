import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import type { ShapeKind, ShapeNodeData, ShapeTone } from "../types/whiteboard";

const TONE_FILLS: Record<ShapeTone, string> = {
  white: "#FFFFFF",
  yellow: "#FFE1A6",
  cream: "#FFF4D6",
  mint: "#D8F5E0",
  sky: "#DCEFFD",
  lavender: "#EAE4FF",
  coral: "#FFE0DB",
};

function renderShapeSvg(shape: ShapeKind, fill: string) {
  switch (shape) {
    case "diamond":
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="wb-shape-svg">
          <polygon
            points="50,2 98,50 50,98 2,50"
            fill={fill}
            stroke="#000000"
            strokeWidth="2.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );
    case "hexagon":
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="wb-shape-svg">
          <polygon
            points="18,2 82,2 98,50 82,98 18,98 2,50"
            fill={fill}
            stroke="#000000"
            strokeWidth="2.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );
    case "circle":
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="wb-shape-svg">
          <ellipse
            cx="50"
            cy="50"
            rx="48"
            ry="48"
            fill={fill}
            stroke="#000000"
            strokeWidth="2.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );
    default:
      return null;
  }
}

export function ShapeNode({ data, selected }: NodeProps) {
  const nodeData = data as ShapeNodeData;
  const shape = nodeData.shape ?? "rounded";
  const tone = nodeData.tone ?? "yellow";
  const fill = TONE_FILLS[tone] ?? TONE_FILLS.yellow;
  const svgShape = renderShapeSvg(shape, fill);

  return (
    <div
      className={`wb-shape-node shape-${shape} ${selected ? "is-selected" : ""}`}
      style={svgShape ? undefined : { background: fill }}
    >
      <NodeResizer
        isVisible={selected}
        minWidth={100}
        minHeight={54}
        lineClassName="wb-resizer-line"
        handleClassName="wb-resizer-handle"
      />
      <Handle type="target" position={Position.Top} id="t" className="wb-handle" />
      <Handle type="target" position={Position.Left} id="l" className="wb-handle" />
      {svgShape}
      <div className="wb-shape-label">{nodeData.label || "Shape"}</div>
      <Handle type="source" position={Position.Right} id="r" className="wb-handle" />
      <Handle type="source" position={Position.Bottom} id="b" className="wb-handle" />
    </div>
  );
}
