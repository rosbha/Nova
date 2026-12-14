import { useCallback, useEffect, useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { workspaceApi, type TrashItem } from "../../services/search-api";
import { EmptyState } from "../common/EmptyState";

interface TrashProps {
  onRestored: () => void;
  onNotify: (message: string) => void;
}

export function Trash({ onRestored, onNotify }: TrashProps) {
  const [items, setItems] = useState<TrashItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTrash = useCallback(async () => {
    setLoading(true);
    const list = await workspaceApi.listTrash();
    setItems(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadTrash();
  }, [loadTrash]);

  async function handleRestore(item: TrashItem) {
    await workspaceApi.restoreItem(item.id, item.itemType);
    onNotify(`Restored "${item.title}"`);
    onRestored();
    await loadTrash();
  }

  async function handlePermanentDelete(item: TrashItem) {
    await workspaceApi.permanentlyDeleteItem(item.id, item.itemType);
    onNotify(`Permanently deleted "${item.title}"`);
    await loadTrash();
  }

  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <h2>Trash ({items.length})</h2>
        <span>Soft-deleted items</span>
      </div>

      {loading ? (
        <EmptyState message="Loading trash…" />
      ) : items.length === 0 ? (
        <EmptyState message="Trash is empty." />
      ) : (
        <div className="favorites-list">
          {items.map((item) => (
            <div className="favorite-row" key={`${item.itemType}-${item.id}`}>
              <span className="favorite-title">{item.title}</span>
              <span className="favorite-category">{item.itemType}</span>
              <button
                type="button"
                className="toolbar-text-btn"
                onClick={() => void handleRestore(item)}
                title="Restore item"
              >
                <RotateCcw size={13} /> Restore
              </button>
              <button
                type="button"
                className="toolbar-text-btn is-danger"
                onClick={() => void handlePermanentDelete(item)}
                title="Delete permanently"
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
