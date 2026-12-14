import type { DocumentItem, WhiteboardItem } from "../types";

export const initialDocuments: DocumentItem[] = [
  {
    id: 1,
    title: "Designing Calm Software",
    description: "Notes on quiet interfaces, progressive disclosure, and thoughtful interactions.",
    lastEdited: "14m",
    type: "document",
    collection: "Architecture",
    favorite: false,
  },
  {
    id: 2,
    title: "Rust IPC Bridge",
    description: "Async command handlers for Tauri v2 with zero-copy buffer communication.",
    lastEdited: "2h",
    type: "markdown",
    collection: "Architecture",
    favorite: true,
  },
  {
    id: 3,
    title: "Tauri Windowing",
    description: "Wayland and X11 client-side decoration behavior for resizable windows.",
    lastEdited: "Yesterday",
    type: "document",
    collection: "Architecture",
    favorite: false,
  },
  {
    id: 4,
    title: "Markdown Spec",
    description: "A collection of markdown syntax and formatting experiments.",
    lastEdited: "2d",
    type: "markdown",
    collection: "Research",
    favorite: false,
  },
];

export const initialWhiteboards: WhiteboardItem[] = [
  { id: 1, title: "System Topology", nodes: 14, connectors: 9, lastEdited: "1h ago", collection: "Architecture" },
  { id: 2, title: "Q4 Knowledge Graph", nodes: 22, connectors: 18, lastEdited: "3d ago", collection: "Research" },
];
