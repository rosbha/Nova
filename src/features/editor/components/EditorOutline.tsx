import { ListTree, X } from "lucide-react";
import type { OutlineHeading } from "../types/editor";

interface EditorOutlineProps {
  headings: OutlineHeading[];
  onSelectHeading: (pos: number) => void;
  onClose: () => void;
}

export function EditorOutline({
  headings,
  onSelectHeading,
  onClose,
}: EditorOutlineProps) {
  return (
    <aside className="editor-outline" aria-label="Document outline">
      <div className="editor-outline-header">
        <div className="editor-outline-title">
          <ListTree size={14} />
          <span>Outline</span>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          title="Hide outline"
        >
          <X size={14} />
        </button>
      </div>

      {headings.length === 0 ? (
        <p className="editor-outline-empty">
          Add headings (H1–H3) to build a document outline.
        </p>
      ) : (
        <nav className="editor-outline-list">
          {headings.map((heading) => (
            <button
              key={heading.id}
              type="button"
              className={`editor-outline-item level-${heading.level}`}
              onClick={() => onSelectHeading(heading.pos)}
              title={heading.text}
            >
              {heading.text}
            </button>
          ))}
        </nav>
      )}
    </aside>
  );
}
