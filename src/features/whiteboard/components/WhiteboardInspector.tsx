import { Copy, Trash2 } from "lucide-react";
import { useDocumentStore } from "../../documents/stores/useDocumentStore";
import type {
  EdgeLineStyle,
  LabeledEdgeData,
  NovaWhiteboardEdge,
  NovaWhiteboardNode,
  ShapeKind,
  ShapeTone,
  StickyTone,
} from "../types/whiteboard";

interface WhiteboardInspectorProps {
  selectedNode: NovaWhiteboardNode | null;
  selectedEdge: NovaWhiteboardEdge | null;
  onUpdateNodeData: (nodeId: string, patch: Record<string, unknown>) => void;
  onUpdateEdgeData: (edgeId: string, patch: Partial<LabeledEdgeData>) => void;
  onDuplicateNode: () => void;
  onDeleteSelected: () => void;
}

const SHAPE_OPTIONS: { value: ShapeKind; label: string }[] = [
  { value: "rounded", label: "Rounded" },
  { value: "rectangle", label: "Rectangle" },
  { value: "pill", label: "Pill" },
  { value: "diamond", label: "Diamond" },
  { value: "circle", label: "Circle" },
  { value: "hexagon", label: "Hexagon" },
];

const SHAPE_TONES: { value: ShapeTone; color: string; label: string }[] = [
  { value: "white", color: "#FFFFFF", label: "White" },
  { value: "cream", color: "#FFF4D6", label: "Cream" },
  { value: "yellow", color: "#FFE1A6", label: "Yellow" },
  { value: "mint", color: "#D8F5E0", label: "Mint" },
  { value: "sky", color: "#DCEFFD", label: "Sky" },
  { value: "lavender", color: "#EAE4FF", label: "Lavender" },
  { value: "coral", color: "#FFE0DB", label: "Coral" },
];

const STICKY_TONES: { value: StickyTone; color: string; label: string }[] = [
  { value: "yellow", color: "#FFE1A6", label: "Yellow" },
  { value: "cream", color: "#FFF4D6", label: "Cream" },
  { value: "mint", color: "#DCFCE7", label: "Mint" },
  { value: "sky", color: "#E0F2FE", label: "Sky" },
];

export function WhiteboardInspector({
  selectedNode,
  selectedEdge,
  onUpdateNodeData,
  onUpdateEdgeData,
  onDuplicateNode,
  onDeleteSelected,
}: WhiteboardInspectorProps) {
  const documents = useDocumentStore((s) => s.documents);

  if (!selectedNode && !selectedEdge) {
    return null;
  }

  if (selectedEdge) {
    const edgeData = (selectedEdge.data ?? {}) as LabeledEdgeData;
    const isDirected = edgeData.directed !== false;
    const lineStyle: EdgeLineStyle = edgeData.lineStyle === "dashed" ? "dashed" : "solid";

    return (
      <aside className="wb-inspector" aria-label="Connection inspector">
        <div className="wb-inspector-header">
          <span>Connection</span>
          <button
            type="button"
            className="icon-button"
            onClick={onDeleteSelected}
            title="Delete connection"
          >
            <Trash2 size={14} />
          </button>
        </div>

        <label className="wb-field">
          <span>Label</span>
          <input
            type="text"
            value={edgeData.label ?? ""}
            onChange={(e) => onUpdateEdgeData(selectedEdge.id, { label: e.target.value })}
            placeholder="Optional label..."
          />
        </label>

        <div className="wb-field">
          <span>Style</span>
          <div className="wb-chip-row">
            <button
              type="button"
              className={`wb-chip ${lineStyle === "solid" ? "is-active" : ""}`}
              onClick={() => onUpdateEdgeData(selectedEdge.id, { lineStyle: "solid" })}
            >
              Solid
            </button>
            <button
              type="button"
              className={`wb-chip ${lineStyle === "dashed" ? "is-active" : ""}`}
              onClick={() => onUpdateEdgeData(selectedEdge.id, { lineStyle: "dashed" })}
            >
              Dashed
            </button>
            <button
              type="button"
              className={`wb-chip ${isDirected ? "is-active" : ""}`}
              onClick={() => onUpdateEdgeData(selectedEdge.id, { directed: !isDirected })}
            >
              Arrow
            </button>
          </div>
        </div>
      </aside>
    );
  }

  if (!selectedNode) return null;

  const data = selectedNode.data;

  return (
    <aside className="wb-inspector" aria-label="Node inspector">
      <div className="wb-inspector-header">
        <span>
          {selectedNode.type === "shapeNode"
            ? "Shape"
            : selectedNode.type === "stickyNode"
              ? "Sticky Note"
              : selectedNode.type === "textNode"
                ? "Text Card"
                : selectedNode.type === "documentLinkNode"
                  ? "Document Link"
                  : selectedNode.type === "markdownLinkNode"
                    ? "Markdown Link"
                    : selectedNode.type === "groupNode"
                      ? "Group"
                      : "Image"}
        </span>
        <div className="wb-inspector-actions">
          <button
            type="button"
            className="icon-button"
            onClick={onDuplicateNode}
            title="Duplicate node"
          >
            <Copy size={14} />
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={onDeleteSelected}
            title="Delete node"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {selectedNode.type === "textNode" && (
        <>
          <label className="wb-field">
            <span>Title</span>
            <input
              type="text"
              value={String(data.label ?? "")}
              onChange={(e) => onUpdateNodeData(selectedNode.id, { label: e.target.value })}
            />
          </label>
          <label className="wb-field">
            <span>Body</span>
            <textarea
              rows={3}
              value={String(data.body ?? "")}
              onChange={(e) => onUpdateNodeData(selectedNode.id, { body: e.target.value })}
            />
          </label>
        </>
      )}

      {selectedNode.type === "stickyNode" && (
        <>
          <label className="wb-field">
            <span>Note</span>
            <textarea
              rows={3}
              value={String(data.text ?? "")}
              onChange={(e) => onUpdateNodeData(selectedNode.id, { text: e.target.value })}
            />
          </label>
          <div className="wb-field">
            <span>Color</span>
            <div className="wb-swatch-row">
              {STICKY_TONES.map((tone) => (
                <button
                  key={tone.value}
                  type="button"
                  className={`wb-swatch ${data.tone === tone.value ? "is-active" : ""}`}
                  style={{ background: tone.color }}
                  title={tone.label}
                  onClick={() => onUpdateNodeData(selectedNode.id, { tone: tone.value })}
                />
              ))}
            </div>
          </div>
        </>
      )}

      {selectedNode.type === "shapeNode" && (
        <>
          <label className="wb-field">
            <span>Label</span>
            <input
              type="text"
              value={String(data.label ?? "")}
              onChange={(e) => onUpdateNodeData(selectedNode.id, { label: e.target.value })}
            />
          </label>
          <div className="wb-field">
            <span>Shape</span>
            <div className="wb-chip-row">
              {SHAPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`wb-chip ${data.shape === opt.value ? "is-active" : ""}`}
                  onClick={() => onUpdateNodeData(selectedNode.id, { shape: opt.value })}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div className="wb-field">
            <span>Fill</span>
            <div className="wb-swatch-row">
              {SHAPE_TONES.map((tone) => (
                <button
                  key={tone.value}
                  type="button"
                  className={`wb-swatch ${data.tone === tone.value ? "is-active" : ""}`}
                  style={{ background: tone.color }}
                  title={tone.label}
                  onClick={() => onUpdateNodeData(selectedNode.id, { tone: tone.value })}
                />
              ))}
            </div>
          </div>
        </>
      )}

      {(selectedNode.type === "documentLinkNode" ||
        selectedNode.type === "markdownLinkNode") && (
        <label className="wb-field">
          <span>
            {selectedNode.type === "documentLinkNode"
              ? "Linked Document"
              : "Linked Markdown"}
          </span>
          <select
            value={String(data.documentId ?? "")}
            onChange={(e) => {
              const docId = Number(e.target.value);
              const target = documents.find((d) => d.id === docId);
              if (target) {
                onUpdateNodeData(selectedNode.id, {
                  documentId: target.id,
                  title: target.title,
                  collection: target.collection,
                  summary: target.description,
                });
              }
            }}
          >
            <option value="">Select a document…</option>
            {documents
              .filter((d) =>
                selectedNode.type === "documentLinkNode"
                  ? d.type === "document"
                  : d.type === "markdown"
              )
              .map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title} ({d.collection})
                </option>
              ))}
          </select>
        </label>
      )}

      {selectedNode.type === "groupNode" && (
        <label className="wb-field">
          <span>Group title</span>
          <input
            type="text"
            value={String(data.title ?? "")}
            onChange={(e) => onUpdateNodeData(selectedNode.id, { title: e.target.value })}
          />
        </label>
      )}

      {selectedNode.type === "imageNode" && (
        <>
          <label className="wb-field">
            <span>Image URL</span>
            <input
              type="url"
              value={String(data.src ?? "")}
              placeholder="https://example.com/image.png"
              onChange={(e) => onUpdateNodeData(selectedNode.id, { src: e.target.value })}
            />
          </label>
          <label className="wb-field">
            <span>Caption</span>
            <input
              type="text"
              value={String(data.caption ?? "")}
              onChange={(e) => onUpdateNodeData(selectedNode.id, { caption: e.target.value })}
            />
          </label>
        </>
      )}
    </aside>
  );
}
