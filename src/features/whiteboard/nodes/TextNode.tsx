import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import type { TextNodeData } from "../types/whiteboard";

export function TextNode({ data, selected }: NodeProps) {
  const nodeData = data as TextNodeData;

  return (
    <div className={`wb-node wb-text-node ${selected ? "is-selected" : ""}`}>
      <NodeResizer
        isVisible={selected}
        minWidth={180}
        minHeight={88}
        lineClassName="wb-resizer-line"
        handleClassName="wb-resizer-handle"
      />
      <Handle type="target" position={Position.Left} className="wb-handle" />
      <div className="wb-text-title">{nodeData.label || "Untitled Note"}</div>
      <div className="wb-text-body">{nodeData.body || "Double-click or select to edit."}</div>
      <Handle type="source" position={Position.Right} className="wb-handle" />
    </div>
  );
}
