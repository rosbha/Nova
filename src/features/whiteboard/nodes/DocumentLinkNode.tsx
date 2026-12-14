import { Handle, Position, type NodeProps } from "@xyflow/react";
import { ArrowUpRight, FileText } from "lucide-react";
import { useDocumentStore } from "../../documents/stores/useDocumentStore";
import { useWhiteboardStore } from "../stores/useWhiteboardStore";
import type { DocumentLinkNodeData } from "../types/whiteboard";

export function DocumentLinkNode({ data, selected }: NodeProps) {
  const nodeData = data as DocumentLinkNodeData;
  const openDocument = useDocumentStore((s) => s.openDocument);
  const closeWhiteboard = useWhiteboardStore((s) => s.closeWhiteboard);

  function handleOpen(e: React.MouseEvent) {
    e.stopPropagation();
    if (!nodeData.documentId) return;
    closeWhiteboard();
    openDocument(nodeData.documentId);
  }

  return (
    <div className={`wb-node wb-doc-node ${selected ? "is-selected" : ""}`}>
      <Handle type="target" position={Position.Left} className="wb-handle" />
      <div className="wb-doc-header">
        <span className="wb-doc-icon">
          <FileText size={14} />
        </span>
        <span className="wb-doc-kind">Document</span>
        <span className="wb-doc-collection">{nodeData.collection || "Workspace"}</span>
      </div>
      <div className="wb-doc-title">{nodeData.title || "Linked Document"}</div>
      {nodeData.summary && <div className="wb-doc-summary">{nodeData.summary}</div>}
      {nodeData.documentId && (
        <button
          type="button"
          className="wb-doc-open-btn nodrag"
          onClick={handleOpen}
          title="Open linked document"
        >
          Open <ArrowUpRight size={12} />
        </button>
      )}
      <Handle type="source" position={Position.Right} className="wb-handle" />
    </div>
  );
}
