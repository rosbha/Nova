import { FileCode, FileText, Star } from "lucide-react";
import type { DocumentItem } from "../../types";
import { EmptyState } from "../common/EmptyState";

interface Props {
  documents: DocumentItem[];
  onOpen: (id: number) => void;
  onToggleFavorite: (id: number) => void;
  favoritesOnly: boolean;
  showAll?: boolean;
}

export function RecentDocuments({ documents, onOpen, onToggleFavorite, favoritesOnly, showAll = false }: Props) {
  const displayed = showAll ? documents : documents.slice(0, 3);

  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <h2>{showAll ? `All documents (${documents.length})` : favoritesOnly ? "Favorite documents" : "Recent documents"}</h2>
        <span>{showAll ? "All items" : "Last 7 days"}</span>
      </div>

      {documents.length === 0 ? (
        <EmptyState message="No documents found." />
      ) : (
        <div className="document-grid">
          {displayed.map((doc) => {
            const Icon = doc.type === "document" ? FileText : FileCode;
            return (
              <article className="document-card" key={doc.id} onClick={() => onOpen(doc.id)}>
                <div className="document-card-heading">
                  <Icon size={16} className="accent-icon" />
                  <strong>{doc.title}</strong>
                  <span>{doc.lastEdited}</span>
                  <button
                    className={`favorite-toggle ${doc.favorite ? "is-favorite" : ""}`}
                    title={doc.favorite ? "Unpin favorite" : "Pin favorite"}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleFavorite(doc.id);
                    }}
                  >
                    <Star size={14} />
                  </button>
                </div>
                <p>{doc.description}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
