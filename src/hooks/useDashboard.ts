import { useEffect } from "react";
import { useDocumentStore } from "../features/documents/stores/useDocumentStore";
import { useWhiteboardStore } from "../features/whiteboard/stores/useWhiteboardStore";

export function useDashboard() {
  const documents = useDocumentStore((s) => s.documents);
  const collections = useDocumentStore((s) => s.collections);
  const activeDocumentId = useDocumentStore((s) => s.activeDocumentId);
  const hydrateDocuments = useDocumentStore((s) => s.hydrate);
  const refreshDocuments = useDocumentStore((s) => s.refresh);
  const openDocument = useDocumentStore((s) => s.openDocument);
  const closeDocument = useDocumentStore((s) => s.closeDocument);
  const createDocument = useDocumentStore((s) => s.createDocument);
  const toggleFavorite = useDocumentStore((s) => s.toggleFavorite);
  const deleteDocument = useDocumentStore((s) => s.deleteDocument);
  const createCollection = useDocumentStore((s) => s.createCollection);
  const deleteCollection = useDocumentStore((s) => s.deleteCollection);

  const whiteboards = useWhiteboardStore((s) => s.whiteboards);
  const activeWhiteboardId = useWhiteboardStore((s) => s.activeWhiteboardId);
  const hydrateWhiteboards = useWhiteboardStore((s) => s.hydrate);
  const refreshWhiteboards = useWhiteboardStore((s) => s.refresh);
  const openWhiteboard = useWhiteboardStore((s) => s.openWhiteboard);
  const closeWhiteboard = useWhiteboardStore((s) => s.closeWhiteboard);
  const createWhiteboard = useWhiteboardStore((s) => s.createWhiteboard);
  const deleteWhiteboard = useWhiteboardStore((s) => s.deleteWhiteboard);

  useEffect(() => {
    void hydrateDocuments();
    void hydrateWhiteboards();
  }, [hydrateDocuments, hydrateWhiteboards]);

  return {
    documents,
    collections,
    whiteboards,
    activeDocumentId,
    activeWhiteboardId,
    openDocument: (id: number) => {
      closeWhiteboard();
      openDocument(id);
    },
    closeDocument,
    openWhiteboard: (id: number) => {
      closeDocument();
      openWhiteboard(id);
    },
    closeWhiteboard,
    createWhiteboard: (collection?: string) => {
      closeDocument();
      return createWhiteboard(collection);
    },
    deleteWhiteboard,
    createDocument: (...args: Parameters<typeof createDocument>) => {
      closeWhiteboard();
      return createDocument(...args);
    },
    toggleFavorite,
    deleteDocument,
    createCollection,
    deleteCollection,
    refreshAll: async () => {
      await Promise.all([refreshDocuments(), refreshWhiteboards()]);
    },
  };
}
