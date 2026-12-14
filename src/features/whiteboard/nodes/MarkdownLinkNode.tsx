import { Handle, Position, type NodeProps } from "@xyflow/react";
import { ArrowUpRight, FileCode } from "lucide-react";
import { useDocumentStore } from "../../documents/stores/useDocumentStore";
import { useWhiteboardStore } from "../stores/useWhiteboardStore";
import type { MarkdownLinkNodeData } from "../types/whiteboard";

export function MarkdownLinkNode({ data, selected }: NodeProps) {
  const nodeData = data as MarkdownLinkNodeData;
  const openDocument = useDocumentStore((s) => s.openDocument);
  const closeWhiteboard = useWhiteboardStore((s) => s.closeWhiteboard);

  function handleOpen(e: React.MouseEvent) {
    e.stopPropagation();
    if (!nodeData.documentId) return;
    closeWhiteboard();
    openDocument(nodeData.documentId);
  }

  return (
    <div className={`wb-node wb-doc-node is-markdown ${selected ? "is-selected" : ""}`}>
      <Handle type="target" position={Position.Left} className="wb-handle" />
      <div className="wb-doc-header">
        <span className="wb-doc-icon">
          <FileCode size={14} />
        </span>
        <span className="wb-doc-kind">.md</span>
        <span className="wb-doc-collection">{nodeData.collection || "Workspace"}</span>
      </div>
      <div className="wb-doc-title">{nodeData.title || "Linked Markdown"}</div>
      {nodeData.summary && <div className="wb-doc-summary">{nodeData.summary}</div>}
      {nodeData.documentId && (
        <button
          type="button"
          className="wb-doc-open-btn nodrag"
          onClick={handleOpen}
          title="Open linked Markdown document"
        >
          Open <ArrowUpRight size={12} />
        </button>
      )}
      <Handle type="source" position={Position.Right} className="wb-handle" />
    </div>
  );
}
