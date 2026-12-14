import { useState } from "react";
import { FileCode, FileText, FolderOpen, LayoutGrid, Plus, Star, Trash2 } from "lucide-react";
import type { DocumentItem, DocumentType, WhiteboardItem } from "../../types";
import { EmptyState } from "../common/EmptyState";

interface Props {
  collections: string[];
  documents: DocumentItem[];
  whiteboards?: WhiteboardItem[];
  onOpenDocument: (id: number) => void;
  onOpenWhiteboard?: (id: number) => void;
  onCreateDocument: (type: DocumentType, collection: string) => void;
  onCreateWhiteboard?: (collection: string) => void;
  onToggleFavorite: (id: number) => void;
  onDeleteDocument: (id: number) => void;
  onCreateCollection: (name: string) => void;
  onDeleteCollection: (name: string) => void;
}

export function CollectionsView({
  collections,
  documents,
  whiteboards = [],
  onOpenDocument,
  onOpenWhiteboard,
  onCreateDocument,
  onCreateWhiteboard,
  onToggleFavorite,
  onDeleteDocument,
  onCreateCollection,
  onDeleteCollection,
}: Props) {
  const [newName, setNewName] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onCreateCollection(trimmed);
    setNewName("");
  }

  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <h2>All collections ({collections.length})</h2>
        <form className="collection-create-form" onSubmit={handleSubmit}>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New collection name..."
          />
          <button type="submit" className="create-button">
            <Plus size={14} /> Add collection
          </button>
        </form>
      </div>

      {collections.length === 0 ? (
        <EmptyState message="No collections yet. Create one above." />
      ) : (
        <div className="collections-stack">
          {collections.map((collection) => {
            const items = documents.filter((doc) => doc.collection === collection);
            const boardItems = whiteboards.filter((wb) => wb.collection === collection);
            return (
              <div className="collection-panel" key={collection}>
                <div className="collection-panel-header">
                  <div className="collection-panel-title">
                    <FolderOpen size={16} />
                    <strong>{collection}</strong>
                    <span>{items.length + boardItems.length} items</span>
                  </div>
                  <div className="collection-panel-actions">
                    <button
                      type="button"
                      className="create-button"
                      onClick={() => onCreateDocument("document", collection)}
                    >
                      <Plus size={14} /> Document
                    </button>
                    <button
                      type="button"
                      className="create-button"
                      onClick={() => onCreateDocument("markdown", collection)}
                    >
                      <Plus size={14} /> Markdown
                    </button>
                    {onCreateWhiteboard && (
                      <button
                        type="button"
                        className="create-button"
                        onClick={() => onCreateWhiteboard(collection)}
                      >
                        <Plus size={14} /> Whiteboard
                      </button>
                    )}
                    <button
                      type="button"
                      className="icon-button"
                      title="Delete collection and its items"
                      onClick={() => onDeleteCollection(collection)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {items.length === 0 && boardItems.length === 0 ? (
                  <EmptyState message={`No items in ${collection}.`} />
                ) : (
                  <div className="document-grid">
                    {items.map((doc) => {
                      const Icon = doc.type === "document" ? FileText : FileCode;
                      return (
                        <article
                          className="document-card"
                          key={doc.id}
                          onClick={() => onOpenDocument(doc.id)}
                        >
                          <div className="document-card-heading">
                            <Icon size={16} className="accent-icon" />
                            <strong>{doc.title}</strong>
                            <span>{doc.lastEdited}</span>
                            <button
                              type="button"
                              className={`icon-button sidebar-action-btn ${doc.favorite ? "is-favorite" : ""}`}
                              title={doc.favorite ? "Remove from favorites" : "Add to favorites"}
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleFavorite(doc.id);
                              }}
                            >
                              <Star size={14} fill={doc.favorite ? "currentColor" : "none"} />
                            </button>
                            <button
                              type="button"
                              className="icon-button sidebar-action-btn"
                              title="Delete document"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteDocument(doc.id);
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <p>{doc.description}</p>
                        </article>
                      );
                    })}
                    {boardItems.map((wb) => (
                      <article
                        className="document-card"
                        key={`wb-${wb.id}`}
                        onClick={() => onOpenWhiteboard?.(wb.id)}
                      >
                        <div className="document-card-heading">
                          <LayoutGrid size={16} className="accent-icon" />
                          <strong>{wb.title}</strong>
                          <span>{wb.lastEdited}</span>
                        </div>
                        <p>{wb.nodes} nodes · {wb.connectors} connectors</p>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
