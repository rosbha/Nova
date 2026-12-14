import { invoke } from "@tauri-apps/api/core";

export interface SearchResultItem {
  id: number;
  itemType: "document" | "markdown" | "whiteboard";
  title: string;
  collection: string;
  snippet: string;
}

export interface TrashItem {
  id: number;
  itemType: "document" | "markdown" | "whiteboard";
  title: string;
  deletedAt: string;
}

export interface WorkspaceStats {
  vaultPath: string;
  documentCount: number;
  markdownCount: number;
  whiteboardCount: number;
  collectionCount: number;
  trashCount: number;
}

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export const workspaceApi = {
  async searchItems(query: string): Promise<SearchResultItem[]> {
    if (!isTauriRuntime() || !query.trim()) return [];
    try {
      return await invoke<SearchResultItem[]>("search_items", { query });
    } catch {
      return [];
    }
  },

  async listTrash(): Promise<TrashItem[]> {
    if (!isTauriRuntime()) return [];
    try {
      return await invoke<TrashItem[]>("list_trash");
    } catch {
      return [];
    }
  },

  async restoreItem(id: number, itemType: string): Promise<void> {
    if (!isTauriRuntime()) return;
    await invoke("restore_item", { id, itemType });
  },

  async permanentlyDeleteItem(id: number, itemType: string): Promise<void> {
    if (!isTauriRuntime()) return;
    await invoke("permanently_delete_item", { id, itemType });
  },

  async getWorkspaceStats(): Promise<WorkspaceStats | null> {
    if (!isTauriRuntime()) return null;
    try {
      return await invoke<WorkspaceStats>("get_workspace_stats");
    } catch {
      return null;
    }
  },
};
