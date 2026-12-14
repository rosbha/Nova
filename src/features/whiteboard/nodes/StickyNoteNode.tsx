import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import type { StickyNodeData } from "../types/whiteboard";

export function StickyNoteNode({ data, selected }: NodeProps) {
  const nodeData = data as StickyNodeData;
  const tone = nodeData.tone ?? "yellow";

  return (
    <div className={`wb-node wb-sticky-node tone-${tone} ${selected ? "is-selected" : ""}`}>
      <NodeResizer
        isVisible={selected}
        minWidth={160}
        minHeight={110}
        lineClassName="wb-resizer-line"
        handleClassName="wb-resizer-handle"
      />
      <Handle type="target" position={Position.Top} className="wb-handle" />
      <Handle type="target" position={Position.Left} className="wb-handle" />
      <div className="wb-sticky-content">
        {nodeData.text || "Sticky note"}
      </div>
      <Handle type="source" position={Position.Right} className="wb-handle" />
      <Handle type="source" position={Position.Bottom} className="wb-handle" />
    </div>
  );
}
