import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Copy,
  ListTree,
  MoreHorizontal,
  PanelLeftOpen,
  Star,
  Trash2,
} from "lucide-react";
import type { SaveStatus } from "../../documents/types/document";
import { EditorStatus } from "./EditorStatus";

interface EditorHeaderProps {
  title: string;
  badge?: string;
  collection: string;
  favorite: boolean;
  lastEdited: string;
  saveStatus: SaveStatus;
  saveError: string | null;
  showOutline?: boolean;
  hideOutlineToggle?: boolean;
  sidebarOpen: boolean;
  onTitleChange: (title: string) => void;
  onToggleFavorite: () => void;
  onToggleOutline?: () => void;
  onToggleSidebar: () => void;
  onBack: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onRetrySave: () => void;
}

export function EditorHeader({
  title,
  badge,
  collection,
  favorite,
  lastEdited,
  saveStatus,
  saveError,
  showOutline = false,
  hideOutlineToggle = false,
  sidebarOpen,
  onTitleChange,
  onToggleFavorite,
  onToggleOutline,
  onToggleSidebar,
  onBack,
  onDuplicate,
  onDelete,
  onRetrySave,
}: EditorHeaderProps) {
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
    <header className="editor-header">
      <div className="editor-header-top">
        <div className="editor-breadcrumb">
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
          <span className="breadcrumb-collection">{collection}</span>
          <ChevronRight size={13} className="breadcrumb-sep" />
          <span className="breadcrumb-current">{title || "Untitled Document"}</span>
        </div>

        <div className="editor-header-actions">
          <EditorStatus
            status={saveStatus}
            errorMessage={saveError}
            lastEdited={lastEdited}
            onRetrySave={onRetrySave}
          />

          <button
            type="button"
            className={`icon-button editor-action-btn ${favorite ? "is-active" : ""}`}
            onClick={onToggleFavorite}
            title={favorite ? "Remove from favorites" : "Add to favorites"}
          >
            <Star size={16} fill={favorite ? "currentColor" : "none"} />
          </button>

          {!hideOutlineToggle && onToggleOutline && (
            <button
              type="button"
              className={`icon-button editor-action-btn ${showOutline ? "is-active" : ""}`}
              onClick={onToggleOutline}
              title={showOutline ? "Hide document outline" : "Show document outline"}
            >
              <ListTree size={16} />
            </button>
          )}

          <div className="editor-more-menu" ref={menuRef}>
            <button
              type="button"
              className="icon-button editor-action-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              title="More actions"
              aria-expanded={menuOpen}
            >
              <MoreHorizontal size={16} />
            </button>

            {menuOpen && (
              <div className="editor-dropdown" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className="editor-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    onDuplicate();
                  }}
                >
                  <Copy size={14} />
                  Duplicate document
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="editor-dropdown-item is-danger"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete();
                  }}
                >
                  <Trash2 size={14} />
                  Delete document
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="editor-title-row">
        <input
          type="text"
          className="editor-title-input"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="Untitled Document"
          aria-label="Document title"
        />
        {badge && <span className="editor-file-badge">{badge}</span>}
      </div>
    </header>
  );
}
