import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  MoreHorizontal,
  PanelLeftOpen,
  Redo2,
  Trash2,
  Undo2,
} from "lucide-react";
import type { SaveStatus } from "../../documents/types/document";
import { EditorStatus } from "../../editor/components/EditorStatus";

interface WhiteboardHeaderProps {
  title: string;
  lastEdited: string;
  saveStatus: SaveStatus;
  zoomPercent: number;
  canUndo: boolean;
  canRedo: boolean;
  sidebarOpen: boolean;
  onTitleChange: (title: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleSidebar: () => void;
  onBack: () => void;
  onDeleteBoard: () => void;
}

export function WhiteboardHeader({
  title,
  lastEdited,
  saveStatus,
  zoomPercent,
  canUndo,
  canRedo,
  sidebarOpen,
  onTitleChange,
  onUndo,
  onRedo,
  onToggleSidebar,
  onBack,
  onDeleteBoard,
}: WhiteboardHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutsideClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [menuOpen]);

  return (
    <header className="wb-header">
      <div className="wb-header-left">
        {!sidebarOpen && (
          <button
            type="button"
            className="icon-button"
            style={{ width: 32, height: 32 }}
            onClick={onToggleSidebar}
            title="Show sidebar"
            aria-label="Show sidebar"
          >
            <PanelLeftOpen size={20} />
          </button>
        )}

        <button
          type="button"
          className="editor-back-btn"
          onClick={onBack}
          title="Back to dashboard"
        >
          <ArrowLeft size={15} />
          <span>Personal Studio</span>
        </button>
        <ChevronRight size={13} className="breadcrumb-sep" />
        <span className="breadcrumb-collection">Whiteboards</span>
        <ChevronRight size={13} className="breadcrumb-sep" />
        <input
          type="text"
          className="wb-title-input"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Untitled Whiteboard"
          aria-label="Whiteboard title"
        />
      </div>

      <div className="wb-header-right">
        <EditorStatus status={saveStatus} lastEdited={lastEdited} />

        <div className="wb-history-group">
          <button
            type="button"
            className="icon-button editor-action-btn"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            className="icon-button editor-action-btn"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 size={15} />
          </button>
        </div>

        <span className="wb-zoom-pill" title="Canvas zoom">
          {zoomPercent}%
        </span>

        <div className="editor-more-menu" ref={menuRef}>
          <button
            type="button"
            className="icon-button editor-action-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            title="More actions"
          >
            <MoreHorizontal size={16} />
          </button>

          {menuOpen && (
            <div className="editor-dropdown" role="menu">
              <button
                type="button"
                role="menuitem"
                className="editor-dropdown-item is-danger"
                onClick={() => {
                  setMenuOpen(false);
                  onDeleteBoard();
                }}
              >
                <Trash2 size={14} />
                Delete whiteboard
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
