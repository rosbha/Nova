import { useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  Bold,
  CheckSquare,
  Code,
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
  Quote,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from "lucide-react";

interface EditorToolbarProps {
  editor: Editor;
}

export function EditorToolbar({ editor }: EditorToolbarProps) {
  const [popoverMode, setPopoverMode] = useState<"link" | "image" | null>(null);
  const [urlInput, setUrlInput] = useState("");

  function openLinkPopover() {
    if (popoverMode === "link") {
      setPopoverMode(null);
      return;
    }
    const existingHref = editor.getAttributes("link").href as string | undefined;
    setUrlInput(existingHref ?? "");
    setPopoverMode("link");
  }

  function openImagePopover() {
    if (popoverMode === "image") {
      setPopoverMode(null);
      return;
    }
    setUrlInput("");
    setPopoverMode("image");
  }

  function handleUrlSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (popoverMode === "link") {
      if (!trimmed) {
        editor.chain().focus().extendMarkRange("link").unsetLink().run();
      } else {
        editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
      }
    } else if (popoverMode === "image" && trimmed) {
      editor.chain().focus().setImage({ src: trimmed }).run();
    }
    setPopoverMode(null);
    setUrlInput("");
  }

  const inTable = editor.isActive("table");

  return (
    <div className="editor-toolbar-wrap">
      <div className="editor-toolbar" role="toolbar" aria-label="Formatting toolbar">
        <div className="toolbar-group">
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 size={15} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("heading", { level: 1 }) ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            title="Heading 1"
          >
            <Heading1 size={15} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("heading", { level: 2 }) ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            title="Heading 2"
          >
            <Heading2 size={15} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("heading", { level: 3 }) ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            title="Heading 3"
          >
            <Heading3 size={15} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("bold") ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="Bold (Ctrl+B)"
          >
            <Bold size={15} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("italic") ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="Italic (Ctrl+I)"
          >
            <Italic size={15} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("underline") ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            title="Underline (Ctrl+U)"
          >
            <UnderlineIcon size={15} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("strike") ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleStrike().run()}
            title="Strikethrough"
          >
            <Strikethrough size={15} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("code") ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleCode().run()}
            title="Inline code"
          >
            <Code size={15} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("bulletList") ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Bullet list"
          >
            <List size={15} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("orderedList") ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            title="Numbered list"
          >
            <ListOrdered size={15} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("taskList") ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleTaskList().run()}
            title="Checklist"
          >
            <CheckSquare size={15} />
          </button>
        </div>

        <div className="toolbar-divider" />

        <div className="toolbar-group">
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("blockquote") ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            title="Blockquote"
          >
            <Quote size={15} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("codeBlock") ? "is-active" : ""}`}
            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
            title="Code block"
          >
            <FileCode2 size={15} />
          </button>
          <button
            type="button"
            className={`toolbar-btn ${editor.isActive("link") ? "is-active" : ""}`}
            onClick={openLinkPopover}
            title="Insert or edit link"
          >
            <LinkIcon size={15} />
          </button>
          {editor.isActive("link") && (
            <button
              type="button"
              className="toolbar-btn"
              onClick={() => editor.chain().focus().unsetLink().run()}
              title="Remove link"
            >
              <Unlink size={15} />
            </button>
          )}
          <button
            type="button"
            className={`toolbar-btn ${inTable ? "is-active" : ""}`}
            onClick={() =>
              editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            }
            title="Insert table"
          >
            <TableIcon size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            onClick={openImagePopover}
            title="Insert image by URL"
          >
            <ImageIcon size={15} />
          </button>
          <button
            type="button"
            className="toolbar-btn"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            title="Horizontal divider"
          >
            <Minus size={15} />
          </button>
        </div>

        {inTable && (
          <>
            <div className="toolbar-divider" />
            <div className="toolbar-group toolbar-table-controls">
              <button
                type="button"
                className="toolbar-text-btn"
                onClick={() => editor.chain().focus().addRowAfter().run()}
                title="Add row below"
              >
                +Row
              </button>
              <button
                type="button"
                className="toolbar-text-btn"
                onClick={() => editor.chain().focus().addColumnAfter().run()}
                title="Add column right"
              >
                +Col
              </button>
              <button
                type="button"
                className="toolbar-text-btn is-danger"
                onClick={() => editor.chain().focus().deleteTable().run()}
                title="Delete table"
              >
                Del Table
              </button>
            </div>
          </>
        )}
      </div>

      {popoverMode && (
        <form className="toolbar-url-popover" onSubmit={handleUrlSubmit}>
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={
              popoverMode === "link" ? "https://example.com" : "https://example.com/image.png"
            }
            autoFocus
          />
          <button type="submit" className="toolbar-popover-apply">
            {popoverMode === "link" ? "Apply link" : "Insert image"}
          </button>
          <button
            type="button"
            className="toolbar-popover-cancel"
            onClick={() => {
              setPopoverMode(null);
              setUrlInput("");
            }}
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}
