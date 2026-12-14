import { invoke } from "@tauri-apps/api/core";
import type { DocumentItem } from "../../../types";
import {
  DocumentMetadataListSchema,
  RichTextDocumentSchema,
  type RichTextDocument,
} from "../types/document";
import {
  MarkdownDocumentSchema,
  type MarkdownDocument,
} from "../../markdown/types/markdown";

/**
 * Persistence adapter for Nova documents.
 *
 * Architecture:
 *   React component -> Zustand store -> DocumentPersistence -> Tauri invoke() -> Rust service
 *
 * NOTE: The Rust backend (`src-tauri/src/lib.rs`) currently only registers the starter `greet`
 * command. Until Rust document commands (`load_document`, `save_document`, `delete_document`,
 * `list_documents`, `save_documents_index`, `list_collections`, `save_collections`) are
 * implemented, this adapter falls back to clearly namespaced `localStorage` entries (`nova:dev:*`)
 * so local editing works during frontend development.
 */

const DEV_DOC_PREFIX = "nova:dev:doc:";
const DEV_DOCS_INDEX_KEY = "nova:dev:documents_index";
const DEV_COLLECTIONS_KEY = "nova:dev:collections";

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export const documentPersistence = {
  async loadDocumentsIndex(fallback: DocumentItem[]): Promise<DocumentItem[]> {
    if (isTauriRuntime()) {
      try {
        const result = await invoke<unknown>("list_documents");
        const parsed = DocumentMetadataListSchema.safeParse(result);
        if (parsed.success) return parsed.data;
      } catch {
        // Rust command not yet implemented; fall through to dev storage
      }
    }

    try {
      const raw = localStorage.getItem(DEV_DOCS_INDEX_KEY);
      if (!raw) return fallback;
      const parsed = DocumentMetadataListSchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : fallback;
    } catch {
      return fallback;
    }
  },

  async saveDocumentsIndex(documents: DocumentItem[]): Promise<void> {
    if (isTauriRuntime()) {
      try {
        await invoke("save_documents_index", { documents });
        return;
      } catch {
        // Rust command not yet implemented; fall through to dev storage
      }
    }

    localStorage.setItem(DEV_DOCS_INDEX_KEY, JSON.stringify(documents));
  },

  async loadCollections(fallback: string[]): Promise<string[]> {
    if (isTauriRuntime()) {
      try {
        const result = await invoke<unknown>("list_collections");
        if (Array.isArray(result) && result.every((item) => typeof item === "string")) {
          return result;
        }
      } catch {
        // Fall through to dev storage
      }
    }

    try {
      const raw = localStorage.getItem(DEV_COLLECTIONS_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
        return parsed;
      }
      return fallback;
    } catch {
      return fallback;
    }
  },

  async saveCollections(collections: string[]): Promise<void> {
    if (isTauriRuntime()) {
      try {
        await invoke("save_collections", { collections });
        return;
      } catch {
        // Fall through to dev storage
      }
    }

    localStorage.setItem(DEV_COLLECTIONS_KEY, JSON.stringify(collections));
  },

  async loadRichTextDocument(id: number): Promise<RichTextDocument | null> {
    if (isTauriRuntime()) {
      try {
        const result = await invoke<unknown>("load_document", { id });
        const parsed = RichTextDocumentSchema.safeParse(result);
        if (parsed.success) return parsed.data;
      } catch {
        // Fall through to dev storage
      }
    }

    try {
      const raw = localStorage.getItem(`${DEV_DOC_PREFIX}${id}`);
      if (!raw) return null;
      const parsed = RichTextDocumentSchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  },

  async saveRichTextDocument(doc: RichTextDocument): Promise<void> {
    const validated = RichTextDocumentSchema.parse(doc);

    if (isTauriRuntime()) {
      try {
        await invoke("save_document", { document: validated });
        return;
      } catch {
        // Fall through to dev storage
      }
    }

    localStorage.setItem(`${DEV_DOC_PREFIX}${validated.id}`, JSON.stringify(validated));
  },

  async loadMarkdownDocument(id: number): Promise<MarkdownDocument | null> {
    if (isTauriRuntime()) {
      try {
        const result = await invoke<unknown>("load_markdown_document", { id });
        const parsed = MarkdownDocumentSchema.safeParse(result);
        if (parsed.success) return parsed.data;
      } catch {
        // Fall through to dev storage
      }
    }

    try {
      const raw = localStorage.getItem(`${DEV_DOC_PREFIX}md:${id}`);
      if (!raw) return null;
      const parsed = MarkdownDocumentSchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  },

  async saveMarkdownDocument(doc: MarkdownDocument): Promise<void> {
    const validated = MarkdownDocumentSchema.parse(doc);

    if (isTauriRuntime()) {
      try {
        await invoke("save_markdown_document", { document: validated });
        return;
      } catch {
        // Fall through to dev storage
      }
    }

    localStorage.setItem(`${DEV_DOC_PREFIX}md:${validated.id}`, JSON.stringify(validated));
  },

  async deleteDocument(id: number): Promise<void> {
    if (isTauriRuntime()) {
      try {
        await invoke("delete_document", { id });
      } catch {
        // Fall through to dev storage
      }
    }

    localStorage.removeItem(`${DEV_DOC_PREFIX}${id}`);
    localStorage.removeItem(`${DEV_DOC_PREFIX}md:${id}`);
  },
};
