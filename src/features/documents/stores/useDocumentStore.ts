import { create } from "zustand";
import type { JSONContent } from "@tiptap/react";
import { initialDocuments } from "../../../data/mockData";
import type { DocumentItem, DocumentType } from "../../../types";
import { documentPersistence } from "../services/documentPersistence";
import {
  createDefaultRichTextContent,
  extractDescriptionFromJSON,
  formatRelativeTime,
  type RichTextDocument,
} from "../types/document";
import {
  createDefaultMarkdownContent,
  extractDescriptionFromMarkdown,
  type MarkdownDocument,
} from "../../markdown/types/markdown";

const DEFAULT_COLLECTIONS = ["Architecture", "Essays", "Research"];

interface DocumentStoreState {
  documents: DocumentItem[];
  collections: string[];
  activeDocumentId: number | null;
  loadedRichTextDocs: Record<number, RichTextDocument>;
  loadedMarkdownDocs: Record<number, MarkdownDocument>;
  hydrated: boolean;

  hydrate: () => Promise<void>;
  refresh: () => Promise<void>;
  openDocument: (id: number) => void;
  closeDocument: () => void;
  loadRichTextDocument: (id: number) => Promise<RichTextDocument | null>;
  saveRichTextDocument: (
    id: number,
    payload: { title: string; content: JSONContent }
  ) => Promise<RichTextDocument>;
  loadMarkdownDocument: (id: number) => Promise<MarkdownDocument | null>;
  saveMarkdownDocument: (
    id: number,
    payload: { title: string; content: string }
  ) => Promise<MarkdownDocument>;
  createDocument: (type: DocumentType, collection?: string) => DocumentItem;
  renameDocument: (id: number, title: string) => void;
  duplicateDocument: (id: number) => Promise<DocumentItem | null>;
  toggleFavorite: (id: number) => void;
  deleteDocument: (id: number) => void;
  createCollection: (name: string) => boolean;
  deleteCollection: (name: string) => void;
}

export const useDocumentStore = create<DocumentStoreState>((set, get) => ({
  documents: initialDocuments,
  collections: DEFAULT_COLLECTIONS,
  activeDocumentId: null,
  loadedRichTextDocs: {},
  loadedMarkdownDocs: {},
  hydrated: false,

  hydrate: async () => {
    if (get().hydrated) return;
    await get().refresh();
  },

  refresh: async () => {
    const [documents, collections] = await Promise.all([
      documentPersistence.loadDocumentsIndex(initialDocuments),
      documentPersistence.loadCollections(DEFAULT_COLLECTIONS),
    ]);
    set({ documents, collections, hydrated: true });
  },

  openDocument: (id: number) => {
    set({ activeDocumentId: id });
  },

  closeDocument: () => {
    set({ activeDocumentId: null });
  },

  loadRichTextDocument: async (id: number) => {
    const cached = get().loadedRichTextDocs[id];
    if (cached) return cached;

    const meta = get().documents.find((d) => d.id === id);
    if (!meta || meta.type !== "document") return null;

    const persisted = await documentPersistence.loadRichTextDocument(id);
    if (persisted) {
      set((state) => ({
        loadedRichTextDocs: { ...state.loadedRichTextDocs, [id]: persisted },
      }));
      return persisted;
    }

    const freshDoc: RichTextDocument = {
      version: 1,
      id: meta.id,
      type: "document",
      title: meta.title,
      collection: meta.collection,
      favorite: meta.favorite,
      content: createDefaultRichTextContent(meta),
      updatedAt: new Date().toISOString(),
    };

    set((state) => ({
      loadedRichTextDocs: { ...state.loadedRichTextDocs, [id]: freshDoc },
    }));
    return freshDoc;
  },

  saveRichTextDocument: async (id, { title, content }) => {
    const meta = get().documents.find((d) => d.id === id);
    const now = new Date().toISOString();
    const cleanTitle = title.trim() || "Untitled Document";

    const docToSave: RichTextDocument = {
      version: 1,
      id,
      type: "document",
      title: cleanTitle,
      collection: meta?.collection ?? "Architecture",
      favorite: meta?.favorite ?? false,
      content,
      updatedAt: now,
    };

    await documentPersistence.saveRichTextDocument(docToSave);

    const description = extractDescriptionFromJSON(content);
    const nextDocuments = get().documents.map((doc) =>
      doc.id === id
        ? {
            ...doc,
            title: cleanTitle,
            description,
            lastEdited: formatRelativeTime(now),
          }
        : doc
    );

    set((state) => ({
      documents: nextDocuments,
      loadedRichTextDocs: { ...state.loadedRichTextDocs, [id]: docToSave },
    }));

    await documentPersistence.saveDocumentsIndex(nextDocuments);
    return docToSave;
  },

  loadMarkdownDocument: async (id: number) => {
    const cached = get().loadedMarkdownDocs[id];
    if (cached) return cached;

    const meta = get().documents.find((d) => d.id === id);
    if (!meta || meta.type !== "markdown") return null;

    const persisted = await documentPersistence.loadMarkdownDocument(id);
    if (persisted) {
      set((state) => ({
        loadedMarkdownDocs: { ...state.loadedMarkdownDocs, [id]: persisted },
      }));
      return persisted;
    }

    const freshDoc: MarkdownDocument = {
      version: 1,
      id: meta.id,
      type: "markdown",
      title: meta.title,
      collection: meta.collection,
      favorite: meta.favorite,
      content: createDefaultMarkdownContent(meta),
      updatedAt: new Date().toISOString(),
    };

    set((state) => ({
      loadedMarkdownDocs: { ...state.loadedMarkdownDocs, [id]: freshDoc },
    }));
    return freshDoc;
  },

  saveMarkdownDocument: async (id, { title, content }) => {
    const meta = get().documents.find((d) => d.id === id);
    const now = new Date().toISOString();
    const cleanTitle = title.trim() || "Untitled Markdown";

    const docToSave: MarkdownDocument = {
      version: 1,
      id,
      type: "markdown",
      title: cleanTitle,
      collection: meta?.collection ?? "Architecture",
      favorite: meta?.favorite ?? false,
      content,
      updatedAt: now,
    };

    await documentPersistence.saveMarkdownDocument(docToSave);

    const description = extractDescriptionFromMarkdown(content);
    const nextDocuments = get().documents.map((doc) =>
      doc.id === id
        ? {
            ...doc,
            title: cleanTitle,
            description,
            lastEdited: formatRelativeTime(now),
          }
        : doc
    );

    set((state) => ({
      documents: nextDocuments,
      loadedMarkdownDocs: { ...state.loadedMarkdownDocs, [id]: docToSave },
    }));

    await documentPersistence.saveDocumentsIndex(nextDocuments);
    return docToSave;
  },

  createDocument: (type, collection) => {
    const { collections, documents } = get();
    const title = type === "document" ? "Untitled Document" : "Untitled Markdown";
    const targetCollection = collection ?? collections[0] ?? "Architecture";

    const nextCollections = collections.includes(targetCollection)
      ? collections
      : [...collections, targetCollection];

    const newDocument: DocumentItem = {
      id: Date.now(),
      title,
      description: "A new space for your ideas...",
      lastEdited: "Just now",
      type,
      collection: targetCollection,
      favorite: false,
    };

    const nextDocuments = [newDocument, ...documents];
    const nextLoadedRich = { ...get().loadedRichTextDocs };
    const nextLoadedMd = { ...get().loadedMarkdownDocs };

    if (type === "document") {
      const richDoc: RichTextDocument = {
        version: 1,
        id: newDocument.id,
        type: "document",
        title: newDocument.title,
        collection: newDocument.collection,
        favorite: false,
        content: createDefaultRichTextContent(),
        updatedAt: new Date().toISOString(),
      };
      nextLoadedRich[newDocument.id] = richDoc;
      void documentPersistence.saveRichTextDocument(richDoc);
    } else {
      const mdDoc: MarkdownDocument = {
        version: 1,
        id: newDocument.id,
        type: "markdown",
        title: newDocument.title,
        collection: newDocument.collection,
        favorite: false,
        content: "",
        updatedAt: new Date().toISOString(),
      };
      nextLoadedMd[newDocument.id] = mdDoc;
      void documentPersistence.saveMarkdownDocument(mdDoc);
    }

    set({
      documents: nextDocuments,
      collections: nextCollections,
      loadedRichTextDocs: nextLoadedRich,
      loadedMarkdownDocs: nextLoadedMd,
      activeDocumentId: newDocument.id,
    });

    void documentPersistence.saveDocumentsIndex(nextDocuments);
    if (nextCollections !== collections) {
      void documentPersistence.saveCollections(nextCollections);
    }

    return newDocument;
  },

  renameDocument: (id, title) => {
    const cleanTitle = title.trim() || "Untitled Document";
    const nextDocuments = get().documents.map((doc) =>
      doc.id === id ? { ...doc, title: cleanTitle } : doc
    );
    const existingLoaded = get().loadedRichTextDocs[id];
    const nextLoaded = existingLoaded
      ? {
          ...get().loadedRichTextDocs,
          [id]: { ...existingLoaded, title: cleanTitle },
        }
      : get().loadedRichTextDocs;

    set({ documents: nextDocuments, loadedRichTextDocs: nextLoaded });
    void documentPersistence.saveDocumentsIndex(nextDocuments);
  },

  duplicateDocument: async (id) => {
    const sourceMeta = get().documents.find((d) => d.id === id);
    if (!sourceMeta) return null;

    const newId = Date.now();
    const copyMeta: DocumentItem = {
      ...sourceMeta,
      id: newId,
      title: `${sourceMeta.title} (Copy)`,
      lastEdited: "Just now",
      favorite: false,
    };

    const nextDocuments = [copyMeta, ...get().documents];
    const nextLoadedRich = { ...get().loadedRichTextDocs };
    const nextLoadedMd = { ...get().loadedMarkdownDocs };

    if (sourceMeta.type === "document") {
      const sourceRich = await get().loadRichTextDocument(id);
      const copyRich: RichTextDocument = {
        version: 1,
        id: newId,
        type: "document",
        title: copyMeta.title,
        collection: copyMeta.collection,
        favorite: false,
        content: sourceRich?.content ?? createDefaultRichTextContent(copyMeta),
        updatedAt: new Date().toISOString(),
      };
      nextLoadedRich[newId] = copyRich;
      await documentPersistence.saveRichTextDocument(copyRich);
    } else {
      const sourceMd = await get().loadMarkdownDocument(id);
      const copyMd: MarkdownDocument = {
        version: 1,
        id: newId,
        type: "markdown",
        title: copyMeta.title,
        collection: copyMeta.collection,
        favorite: false,
        content: sourceMd?.content ?? createDefaultMarkdownContent(copyMeta),
        updatedAt: new Date().toISOString(),
      };
      nextLoadedMd[newId] = copyMd;
      await documentPersistence.saveMarkdownDocument(copyMd);
    }

    set({
      documents: nextDocuments,
      loadedRichTextDocs: nextLoadedRich,
      loadedMarkdownDocs: nextLoadedMd,
      activeDocumentId: newId,
    });

    await documentPersistence.saveDocumentsIndex(nextDocuments);
    return copyMeta;
  },

  toggleFavorite: (id) => {
    const nextDocuments = get().documents.map((doc) =>
      doc.id === id ? { ...doc, favorite: !doc.favorite } : doc
    );
    const existingLoaded = get().loadedRichTextDocs[id];
    const nextLoaded = existingLoaded
      ? {
          ...get().loadedRichTextDocs,
          [id]: { ...existingLoaded, favorite: !existingLoaded.favorite },
        }
      : get().loadedRichTextDocs;

    set({ documents: nextDocuments, loadedRichTextDocs: nextLoaded });
    void documentPersistence.saveDocumentsIndex(nextDocuments);
  },

  deleteDocument: (id) => {
    const nextDocuments = get().documents.filter((doc) => doc.id !== id);
    const nextLoadedRich = { ...get().loadedRichTextDocs };
    const nextLoadedMd = { ...get().loadedMarkdownDocs };
    delete nextLoadedRich[id];
    delete nextLoadedMd[id];

    set((state) => ({
      documents: nextDocuments,
      loadedRichTextDocs: nextLoadedRich,
      loadedMarkdownDocs: nextLoadedMd,
      activeDocumentId: state.activeDocumentId === id ? null : state.activeDocumentId,
    }));

    void documentPersistence.deleteDocument(id);
    void documentPersistence.saveDocumentsIndex(nextDocuments);
  },

  createCollection: (name) => {
    const trimmed = name.trim();
    const { collections } = get();
    if (!trimmed || collections.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      return false;
    }
    const nextCollections = [...collections, trimmed];
    set({ collections: nextCollections });
    void documentPersistence.saveCollections(nextCollections);
    return true;
  },

  deleteCollection: (name) => {
    const { collections, documents, activeDocumentId } = get();
    const removedIds = new Set(
      documents.filter((doc) => doc.collection === name).map((doc) => doc.id)
    );
    const nextCollections = collections.filter((c) => c !== name);
    const nextDocuments = documents.filter((doc) => doc.collection !== name);
    const nextLoaded = { ...get().loadedRichTextDocs };

    removedIds.forEach((id) => {
      delete nextLoaded[id];
      void documentPersistence.deleteDocument(id);
    });

    set({
      collections: nextCollections,
      documents: nextDocuments,
      loadedRichTextDocs: nextLoaded,
      activeDocumentId:
        activeDocumentId !== null && removedIds.has(activeDocumentId)
          ? null
          : activeDocumentId,
    });

    void documentPersistence.saveCollections(nextCollections);
    void documentPersistence.saveDocumentsIndex(nextDocuments);
  },
}));
