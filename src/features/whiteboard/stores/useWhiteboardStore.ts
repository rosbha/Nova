import { create } from "zustand";
import { initialWhiteboards } from "../../../data/mockData";
import type { WhiteboardItem } from "../../../types";
import { formatRelativeTime } from "../../documents/types/document";
import { whiteboardPersistence } from "../services/whiteboardPersistence";
import {
  createSeedWhiteboardScene,
  type WhiteboardScene,
} from "../types/whiteboard";

interface WhiteboardStoreState {
  whiteboards: WhiteboardItem[];
  activeWhiteboardId: number | null;
  loadedScenes: Record<number, WhiteboardScene>;
  hydrated: boolean;

  hydrate: () => Promise<void>;
  refresh: () => Promise<void>;
  openWhiteboard: (id: number) => void;
  closeWhiteboard: () => void;
  loadScene: (id: number) => Promise<WhiteboardScene>;
  saveScene: (scene: WhiteboardScene) => Promise<WhiteboardScene>;
  createWhiteboard: (collection?: string) => WhiteboardItem;
  deleteWhiteboard: (id: number) => void;
}

export const useWhiteboardStore = create<WhiteboardStoreState>((set, get) => ({
  whiteboards: initialWhiteboards,
  activeWhiteboardId: null,
  loadedScenes: {},
  hydrated: false,

  hydrate: async () => {
    if (get().hydrated) return;
    await get().refresh();
  },

  refresh: async () => {
    const whiteboards = await whiteboardPersistence.loadWhiteboardsIndex(initialWhiteboards);
    set({ whiteboards, hydrated: true });
  },

  openWhiteboard: (id) => {
    set({ activeWhiteboardId: id });
  },

  closeWhiteboard: () => {
    set({ activeWhiteboardId: null });
  },

  loadScene: async (id) => {
    const cached = get().loadedScenes[id];
    if (cached) return cached;

    const meta = get().whiteboards.find((b) => b.id === id);
    const persisted = await whiteboardPersistence.loadWhiteboardScene(id);
    if (persisted) {
      set((state) => ({
        loadedScenes: { ...state.loadedScenes, [id]: persisted },
      }));
      return persisted;
    }

    const seeded = createSeedWhiteboardScene(id, meta?.title ?? "Untitled Whiteboard");
    set((state) => ({
      loadedScenes: { ...state.loadedScenes, [id]: seeded },
    }));
    return seeded;
  },

  saveScene: async (scene) => {
    const now = new Date().toISOString();
    const cleanTitle = scene.title.trim() || "Untitled Whiteboard";
    const sceneToSave: WhiteboardScene = {
      ...scene,
      version: 1,
      title: cleanTitle,
      updatedAt: now,
    };

    await whiteboardPersistence.saveWhiteboardScene(sceneToSave);

    const nextWhiteboards = get().whiteboards.map((board) =>
      board.id === scene.id
        ? {
            ...board,
            title: cleanTitle,
            nodes: sceneToSave.nodes.length,
            connectors: sceneToSave.edges.length,
            lastEdited: formatRelativeTime(now),
          }
        : board
    );

    set((state) => ({
      whiteboards: nextWhiteboards,
      loadedScenes: { ...state.loadedScenes, [scene.id]: sceneToSave },
    }));

    await whiteboardPersistence.saveWhiteboardsIndex(nextWhiteboards);
    return sceneToSave;
  },

  createWhiteboard: (collection) => {
    const id = Date.now();
    const seed = createSeedWhiteboardScene(id, "Untitled Whiteboard");
    const newBoard: WhiteboardItem = {
      id,
      title: seed.title,
      nodes: seed.nodes.length,
      connectors: seed.edges.length,
      lastEdited: "Just now",
      collection: collection ?? "Architecture",
    };

    const nextWhiteboards = [newBoard, ...get().whiteboards];
    set((state) => ({
      whiteboards: nextWhiteboards,
      loadedScenes: { ...state.loadedScenes, [id]: seed },
      activeWhiteboardId: id,
    }));

    void whiteboardPersistence.saveWhiteboardScene(seed);
    void whiteboardPersistence.saveWhiteboardsIndex(nextWhiteboards);
    return newBoard;
  },

  deleteWhiteboard: (id) => {
    const nextWhiteboards = get().whiteboards.filter((b) => b.id !== id);
    const nextLoaded = { ...get().loadedScenes };
    delete nextLoaded[id];

    set((state) => ({
      whiteboards: nextWhiteboards,
      loadedScenes: nextLoaded,
      activeWhiteboardId: state.activeWhiteboardId === id ? null : state.activeWhiteboardId,
    }));

    void whiteboardPersistence.deleteWhiteboard(id);
    void whiteboardPersistence.saveWhiteboardsIndex(nextWhiteboards);
  },
}));
