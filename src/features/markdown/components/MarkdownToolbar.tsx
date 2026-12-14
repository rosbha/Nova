import { useRef } from "react";
import {
  Bold,
  CheckSquare,
  Code,
  Columns2,
  Copy,
  Download,
  Eye,
  FileCode2,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Pencil,
  Quote,
  Strikethrough,
  Table as TableIcon,
  Upload,
} from "lucide-react";
import type { MarkdownViewMode } from "../types/markdown";
import type { MarkdownFormatAction } from "../parser/markdownUtils";

interface MarkdownToolbarProps {
  viewMode: MarkdownViewMode;
  onChangeViewMode: (mode: MarkdownViewMode) => void;
  onFormat: (action: MarkdownFormatAction) => void;
  onImportFile: (file: File) => void;
  onExportFile: () => void;
  onCopyMarkdown: () => void;
}

export function MarkdownToolbar({
  viewMode,
  onChangeViewMode,
  onFormat,
  onImportFile,
  onExportFile,
  onCopyMarkdown,
}: MarkdownToolbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canEdit = viewMode !== "preview";

  return (
    <div className="editor-toolbar-wrap">
      <div className="editor-toolbar markdown-toolbar" role="toolbar" aria-label="Markdown toolbar">
        <div className="md-mode-switcher" role="group" aria-label="Markdown view mode">
          <button
            type="button"
            className={`md-mode-btn ${viewMode === "editor" ? "is-active" : ""}`}
            onClick={() => onChangeViewMode("editor")}
            title="Editor only"
          >
            <Pencil size={13} />
            Editor
          </button>
          <button
            type="button"
            className={`md-mode-btn ${viewMode === "split" ? "is-active" : ""}`}
            onClick={() => onChangeViewMode("split")}
            title="Split view"
          >
            <Columns2 size={13} />
            Split
          </button>
          <button
            type="button"
            className={`md-mode-btn ${viewMode === "preview" ? "is-active" : ""}`}
            onClick={() => onChangeViewMode("preview")}
            title="Preview only"
          >
            <Eye size={13} />
            Preview
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("h1")}
            title="Heading 1 (# )"
          >
            <Heading1 size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("h2")}
            title="Heading 2 (## )"
          >
            <Heading2 size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("h3")}
            title="Heading 3 (### )"
          >
            <Heading3 size={15} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("bold")}
            title="Bold (Ctrl+B)"
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("italic")}
            title="Italic (Ctrl+I)"
          >
            <Italic size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("strike")}
            title="Strikethrough"
          >
            <Strikethrough size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("code")}
            title="Inline code"
          >
            <Code size={15} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("ul")}
            title="Bullet list (- )"
          >
            <List size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("ol")}
            title="Numbered list (1. )"
          >
            <ListOrdered size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("task")}
            title="Task list (- [ ] )"
          >
            <CheckSquare size={15} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("quote")}
            title="Blockquote (> )"
          >
            <Quote size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("codeblock")}
            title="Fenced code block (```)"
          >
            <FileCode2 size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("link")}
            title="Link"
          >
            <LinkIcon size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("image")}
            title="Image"
          >
            <ImageIcon size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("table")}
            title="Table"
          >
            <TableIcon size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            disabled={!canEdit}
            onClick={() => onFormat("hr")}
            title="Horizontal rule (---)"
          >
            <Minus size={15} />
          </button>
        </div>

        <div className="md-toolbar-right">
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportFile(file);
                e.target.value = "";
              }
            }}
          />
          <button
            type="button"
            className="toolbar-text-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Import .md file"
          >
            <Upload size={13} />
            Import
          </button>
          <button
            type="button"
            className="toolbar-text-btn"
            onClick={onExportFile}
            title="Export .md file"
          >
            <Download size={13} />
            Export
          </button>
          <button
            type="button"
            className="toolbar-text-btn"
            onClick={onCopyMarkdown}
            title="Copy raw Markdown"
          >
            <Copy size={13} />
            Copy
          </button>
        </div>
      </div>
    </div>
  );
}
