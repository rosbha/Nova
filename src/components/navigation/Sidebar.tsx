import { useEffect, useRef, useState } from "react";
import {
  ChevronDown, ChevronRight, FileCode, FileText, Folder, FolderOpen,
  Layers, LayoutGrid, PanelLeftClose, Plus, Star, Trash2
} from "lucide-react";
import type { DocumentItem, DocumentType, WhiteboardItem } from "../../types";

interface Props {
  documents: DocumentItem[];
  whiteboards?: WhiteboardItem[];
  collections: string[];
  onCreate: (type: DocumentType, collection?: string) => void;
  onCreateWhiteboard?: (collection?: string) => void;
  onOpenDocument: (id: number) => void;
  onOpenWhiteboard?: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onDelete: (id: number) => void;
  onDeleteWhiteboard?: (id: number) => void;
  onCreateCollection: (name: string) => void;
  onDeleteCollection: (name: string) => void;
  onSeeAllCollections: () => void;
  onSeeAllDocuments: () => void;
  onCollapse: () => void;
}

interface SidebarDocItemProps {
  doc: DocumentItem;
  nested?: boolean;
  onOpenDocument: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  onDelete: (id: number) => void;
}

function SidebarDocItem({
  doc,
  nested = false,
  onOpenDocument,
  onToggleFavorite,
  onDelete,
}: SidebarDocItemProps) {
  return (
    <div className={`sidebar-item ${nested ? "nested-item" : ""}`}>
      <button
        type="button"
        className="sidebar-item-main"
        onClick={() => onOpenDocument(doc.id)}
      >
        {doc.type === "document" ? <FileText size={14} /> : <FileCode size={14} />}
        <span>{doc.title}</span>
      </button>

      <div className="sidebar-item-actions">
        <button
          type="button"
          className={`icon-button sidebar-action-btn ${doc.favorite ? "is-favorite" : ""}`}
          title={doc.favorite ? "Remove from favorites" : "Add to favorites"}
          onClick={() => onToggleFavorite(doc.id)}
        >
          <Star size={13} fill={doc.favorite ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          className="icon-button sidebar-action-btn delete-button"
          title="Delete document"
          onClick={() => onDelete(doc.id)}
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}

export function Sidebar({
  documents,
  whiteboards = [],
  collections,
  onCreate,
  onCreateWhiteboard,
  onOpenDocument,
  onOpenWhiteboard,
  onToggleFavorite,
  onDelete,
  onDeleteWhiteboard,
  onCreateCollection,
  onDeleteCollection,
  onSeeAllCollections,
  onSeeAllDocuments,
  onCollapse,
}: Props) {
  const [expanded, setExpanded] = useState<string[]>(["Architecture"]);
  const [addingCollection, setAddingCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState("");
  const [addingToCollection, setAddingToCollection] = useState<string | null>(null);
  const addMenuContainerRef = useRef<HTMLDivElement>(null);
  const addCollectionContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!addingCollection) return;

    function handleOutside(event: MouseEvent | FocusEvent) {
      if (
        addCollectionContainerRef.current &&
        !addCollectionContainerRef.current.contains(event.target as Node)
      ) {
        setAddingCollection(false);
        setNewCollectionName("");
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAddingCollection(false);
        setNewCollectionName("");
      }
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("focusin", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [addingCollection]);

  useEffect(() => {
    if (!addingToCollection) return;

    function handleOutsideInteraction(event: MouseEvent | FocusEvent) {
      if (
        addMenuContainerRef.current &&
        !addMenuContainerRef.current.contains(event.target as Node)
      ) {
        setAddingToCollection(null);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAddingToCollection(null);
      }
    }

    document.addEventListener("mousedown", handleOutsideInteraction);
    document.addEventListener("focusin", handleOutsideInteraction);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideInteraction);
      document.removeEventListener("focusin", handleOutsideInteraction);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [addingToCollection]);

  function handleAddCollection(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newCollectionName.trim();
    if (!trimmed) return;
    onCreateCollection(trimmed);
    setExpanded((current) => (current.includes(trimmed) ? current : [...current, trimmed]));
    setNewCollectionName("");
    setAddingCollection(false);
  }

  function toggle(name: string) {
    setExpanded((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name]
    );
  }

  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <button type="button" className="workspace-switch">
          <span className="status-dot" />
          <span>Nova</span>
        </button>
        <button
          type="button"
          className="icon-button"
          title="Collapse sidebar"
          onClick={onCollapse}
        >
          <PanelLeftClose size={16} />
        </button>
      </header>

      <div className="sidebar-scroll">
        <p className="sidebar-label">Favorites</p>
        {documents.filter((doc) => doc.favorite).map((doc) => (
          <SidebarDocItem
            key={doc.id}
            doc={doc}
            onOpenDocument={onOpenDocument}
            onToggleFavorite={onToggleFavorite}
            onDelete={onDelete}
          />
        ))}

        <p className="sidebar-label section-gap">All Documents</p>
        {documents.slice(0, 3).map((doc) => (
          <SidebarDocItem
            key={doc.id}
            doc={doc}
            onOpenDocument={onOpenDocument}
            onToggleFavorite={onToggleFavorite}
            onDelete={onDelete}
          />
        ))}
        {documents.length > 3 && (
          <button type="button" className="sidebar-see-more" onClick={onSeeAllDocuments}>
            See more ({documents.length - 3})
          </button>
        )}

        <div ref={addCollectionContainerRef}>
          <div className="sidebar-section-header section-gap">
            <p className="sidebar-label">Collections</p>
            <button
              type="button"
              className="icon-button sidebar-action-btn"
              title="New collection"
              onClick={() => {
                setAddingCollection((open) => {
                  if (open) setNewCollectionName("");
                  return !open;
                });
              }}
            >
              <Plus size={14} />
            </button>
          </div>

          {addingCollection && (
            <form className="sidebar-add-collection" onSubmit={handleAddCollection}>
              <input
                type="text"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setAddingCollection(false);
                    setNewCollectionName("");
                  }
                }}
                placeholder="Collection name..."
                autoFocus
              />
              <button type="submit" className="icon-button sidebar-action-btn" title="Add collection">
                <Plus size={14} />
              </button>
            </form>
          )}
        </div>

        {collections.slice(0, 3).map((collection) => {
          const isOpen = expanded.includes(collection);
          const items = documents.filter((doc) => doc.collection === collection);
          const boardItems = whiteboards.filter((wb) => wb.collection === collection);
          const isAddingHere = addingToCollection === collection;

          return (
            <div
              key={collection}
              ref={isAddingHere ? addMenuContainerRef : undefined}
            >
              <div className="sidebar-item collection-item">
                <button
                  type="button"
                  className="sidebar-item-main"
                  onClick={() => toggle(collection)}
                >
                  {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  {isOpen ? <FolderOpen size={15} /> : <Folder size={15} />}
                  <span>{collection}</span>
                </button>
                <div className="sidebar-item-actions">
                  <button
                    type="button"
                    className={`icon-button sidebar-action-btn ${isAddingHere ? "is-favorite" : ""}`}
                    title={`Add to ${collection}`}
                    onClick={() =>
                      setAddingToCollection((prev) =>
                        prev === collection ? null : collection
                      )
                    }
                  >
                    <Plus size={13} />
                  </button>
                  <button
                    type="button"
                    className="icon-button sidebar-action-btn delete-button"
                    title="Delete collection and its items"
                    onClick={() => onDeleteCollection(collection)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              {isAddingHere && (
                <div className="sidebar-collection-menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    className="sidebar-collection-menu-item"
                    onClick={() => {
                      onCreate("document", collection);
                      setExpanded((current) =>
                        current.includes(collection) ? current : [...current, collection]
                      );
                      setAddingToCollection(null);
                    }}
                  >
                    <FileText size={14} />
                    <span>Document</span>
                    <kbd>Editor</kbd>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="sidebar-collection-menu-item"
                    onClick={() => {
                      onCreate("markdown", collection);
                      setExpanded((current) =>
                        current.includes(collection) ? current : [...current, collection]
                      );
                      setAddingToCollection(null);
                    }}
                  >
                    <FileCode size={14} />
                    <span>Markdown</span>
                    <kbd>.md</kbd>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="sidebar-collection-menu-item"
                    onClick={() => {
                      onCreateWhiteboard?.(collection);
                      setExpanded((current) =>
                        current.includes(collection) ? current : [...current, collection]
                      );
                      setAddingToCollection(null);
                    }}
                  >
                    <LayoutGrid size={14} />
                    <span>Whiteboard</span>
                    <kbd>Canvas</kbd>
                  </button>
                </div>
              )}

              {isOpen && items.slice(0, 3).map((doc) => (
                <SidebarDocItem
                  key={doc.id}
                  doc={doc}
                  nested
                  onOpenDocument={onOpenDocument}
                  onToggleFavorite={onToggleFavorite}
                  onDelete={onDelete}
                />
              ))}
              {isOpen && boardItems.map((wb) => (
                <div className="sidebar-item nested-item" key={`wb-${wb.id}`}>
                  <button
                    type="button"
                    className="sidebar-item-main"
                    onClick={() => onOpenWhiteboard?.(wb.id)}
                  >
                    <LayoutGrid size={14} />
                    <span>{wb.title}</span>
                  </button>
                  {onDeleteWhiteboard && (
                    <div className="sidebar-item-actions">
                      <button
                        type="button"
                        className="icon-button sidebar-action-btn delete-button"
                        title="Delete whiteboard"
                        onClick={() => onDeleteWhiteboard(wb.id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {isOpen && items.length > 3 && (
                <button
                  type="button"
                  className="sidebar-see-more nested-item"
                  onClick={onSeeAllCollections}
                >
                  See more ({items.length - 3})
                </button>
              )}
            </div>
          );
        })}
        {collections.length > 3 && (
          <button type="button" className="sidebar-see-more" onClick={onSeeAllCollections}>
            See more ({collections.length - 3})
          </button>
        )}

        <p className="sidebar-label section-gap">Recent</p>
        {documents.slice(0, 4).map((doc) => (
          <SidebarDocItem
            key={doc.id}
            doc={doc}
            onOpenDocument={onOpenDocument}
            onToggleFavorite={onToggleFavorite}
            onDelete={onDelete}
          />
        ))}
      </div>

      <footer className="sidebar-footer">
        <Layers size={14} />
        Local vault · {documents.length + whiteboards.length}{" "}
        {documents.length + whiteboards.length === 1 ? "item" : "items"}
      </footer>
    </aside>
  );
}
