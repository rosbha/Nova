import { NodeResizer, type NodeProps } from "@xyflow/react";
import type { GroupNodeData } from "../types/whiteboard";

export function GroupNode({ data, selected }: NodeProps) {
  const nodeData = data as GroupNodeData;

  return (
    <div className={`wb-group-node ${selected ? "is-selected" : ""}`}>
      <NodeResizer
        isVisible={selected}
        minWidth={260}
        minHeight={180}
        lineClassName="wb-resizer-line"
        handleClassName="wb-resizer-handle"
      />
      <div className="wb-group-label">{nodeData.title || "Group"}</div>
    </div>
  );
}
