import { invoke } from "@tauri-apps/api/core";
import type { WhiteboardItem } from "../../../types";
import {
  WhiteboardMetadataListSchema,
  WhiteboardSceneSchema,
  type WhiteboardScene,
} from "../types/whiteboard";

const DEV_WB_PREFIX = "nova:dev:wb:";
const DEV_WB_INDEX_KEY = "nova:dev:whiteboards_index";

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export const whiteboardPersistence = {
  async loadWhiteboardsIndex(fallback: WhiteboardItem[]): Promise<WhiteboardItem[]> {
    if (isTauriRuntime()) {
      try {
        const result = await invoke<unknown>("list_whiteboards");
        const parsed = WhiteboardMetadataListSchema.safeParse(result);
        if (parsed.success) return parsed.data;
      } catch {
        // Fall through to dev storage
      }
    }

    try {
      const raw = localStorage.getItem(DEV_WB_INDEX_KEY);
      if (!raw) return fallback;
      const parsed = WhiteboardMetadataListSchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : fallback;
    } catch {
      return fallback;
    }
  },

  async saveWhiteboardsIndex(whiteboards: WhiteboardItem[]): Promise<void> {
    if (isTauriRuntime()) {
      try {
        await invoke("save_whiteboards_index", { whiteboards });
        return;
      } catch {
        // Fall through to dev storage
      }
    }

    localStorage.setItem(DEV_WB_INDEX_KEY, JSON.stringify(whiteboards));
  },

  async loadWhiteboardScene(id: number): Promise<WhiteboardScene | null> {
    if (isTauriRuntime()) {
      try {
        const result = await invoke<unknown>("load_whiteboard", { id });
        const parsed = WhiteboardSceneSchema.safeParse(result);
        if (parsed.success) return parsed.data as unknown as WhiteboardScene;
      } catch {
        // Fall through to dev storage
      }
    }

    try {
      const raw = localStorage.getItem(`${DEV_WB_PREFIX}${id}`);
      if (!raw) return null;
      const parsed = WhiteboardSceneSchema.safeParse(JSON.parse(raw));
      return parsed.success ? (parsed.data as unknown as WhiteboardScene) : null;
    } catch {
      return null;
    }
  },

  async saveWhiteboardScene(scene: WhiteboardScene): Promise<void> {
    const validated = WhiteboardSceneSchema.parse(scene);

    if (isTauriRuntime()) {
      try {
        await invoke("save_whiteboard", { whiteboard: validated });
        return;
      } catch {
        // Fall through to dev storage
      }
    }

    localStorage.setItem(`${DEV_WB_PREFIX}${validated.id}`, JSON.stringify(validated));
  },

  async deleteWhiteboard(id: number): Promise<void> {
    if (isTauriRuntime()) {
      try {
        await invoke("delete_whiteboard", { id });
      } catch {
        // Fall through to dev storage
      }
    }

    localStorage.removeItem(`${DEV_WB_PREFIX}${id}`);
  },
};
