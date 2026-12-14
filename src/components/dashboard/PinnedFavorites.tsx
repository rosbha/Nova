import { Star } from "lucide-react";
import type { DocumentItem } from "../../types";
import { EmptyState } from "../common/EmptyState";

interface Props {
  documents: DocumentItem[];
  onOpen: (id: number) => void;
  onToggleFavorite: (id: number) => void;
}

export function PinnedFavorites({ documents, onOpen, onToggleFavorite }: Props) {
  const favorites = documents.filter((doc) => doc.favorite);

  return (
    <section className="dashboard-section">
      <div className="section-heading"><h2>Pinned favorites</h2></div>
      {favorites.length === 0 ? (
        <EmptyState message="No pinned favorites yet." />
      ) : (
        <div className="favorites-list">
          {favorites.map((doc) => (
            <div className="favorite-row" key={doc.id}>
              <button className="favorite-star" onClick={() => onToggleFavorite(doc.id)} title="Unpin">
                <Star size={17} />
              </button>
              <button className="favorite-title" onClick={() => onOpen(doc.id)}>{doc.title}</button>
              <span className="favorite-category">{doc.collection}</span>
              <time>Edited {doc.lastEdited}</time>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
