import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react";
import { Image as ImageIcon } from "lucide-react";
import type { ImageNodeData } from "../types/whiteboard";

export function ImageNode({ data, selected }: NodeProps) {
  const nodeData = data as ImageNodeData;

  return (
    <div className={`wb-node wb-image-node ${selected ? "is-selected" : ""}`}>
      <NodeResizer
        isVisible={selected}
        minWidth={180}
        minHeight={140}
        lineClassName="wb-resizer-line"
        handleClassName="wb-resizer-handle"
      />
      <Handle type="target" position={Position.Left} className="wb-handle" />
      {nodeData.src ? (
        <img
          src={nodeData.src}
          alt={nodeData.caption || "Whiteboard image"}
          className="wb-image-preview"
          draggable={false}
        />
      ) : (
        <div className="wb-image-placeholder">
          <ImageIcon size={22} />
          <span>No image URL</span>
        </div>
      )}
      {nodeData.caption && <div className="wb-image-caption">{nodeData.caption}</div>}
      <Handle type="source" position={Position.Right} className="wb-handle" />
    </div>
  );
}
