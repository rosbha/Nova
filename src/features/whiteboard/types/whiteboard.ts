import { z } from "zod";
import type { Edge, Node, Viewport } from "@xyflow/react";

export type WhiteboardNodeType =
  | "textNode"
  | "stickyNode"
  | "shapeNode"
  | "documentLinkNode"
  | "markdownLinkNode"
  | "groupNode"
  | "imageNode";

export type StickyTone = "yellow" | "cream" | "mint" | "sky";

export type ShapeKind =
  | "rounded"
  | "rectangle"
  | "pill"
  | "diamond"
  | "circle"
  | "hexagon";

export type ShapeTone = "white" | "yellow" | "cream" | "mint" | "sky" | "lavender" | "coral";

export interface TextNodeData extends Record<string, unknown> {
  label: string;
  body: string;
}

export interface StickyNodeData extends Record<string, unknown> {
  text: string;
  tone: StickyTone;
}

export interface ShapeNodeData extends Record<string, unknown> {
  label: string;
  shape: ShapeKind;
  tone: ShapeTone;
}

export interface DocumentLinkNodeData extends Record<string, unknown> {
  documentId?: number;
  title: string;
  collection: string;
  summary: string;
}

export interface MarkdownLinkNodeData extends Record<string, unknown> {
  documentId?: number;
  title: string;
  collection: string;
  summary: string;
}

export interface GroupNodeData extends Record<string, unknown> {
  title: string;
}

export interface ImageNodeData extends Record<string, unknown> {
  src: string;
  caption: string;
}

export type NovaWhiteboardNode = Node<Record<string, unknown>, WhiteboardNodeType>;

export type EdgeLineStyle = "solid" | "dashed";

export interface LabeledEdgeData extends Record<string, unknown> {
  label?: string;
  lineStyle?: EdgeLineStyle;
  directed?: boolean;
}

export type NovaWhiteboardEdge = Edge<LabeledEdgeData>;

export type WhiteboardToolMode = "select" | "draw" | "erase";

export interface StrokePoint {
  x: number;
  y: number;
}

export interface WhiteboardStroke {
  id: string;
  points: StrokePoint[];
  color: string;
  width: number;
}

export interface WhiteboardScene {
  version: 1;
  id: number;
  title: string;
  nodes: NovaWhiteboardNode[];
  edges: NovaWhiteboardEdge[];
  strokes?: WhiteboardStroke[];
  viewport: Viewport;
  updatedAt: string;
}

export const WhiteboardSceneSchema = z.object({
  version: z.literal(1),
  id: z.number(),
  title: z.string(),
  nodes: z.array(z.record(z.string(), z.unknown())),
  edges: z.array(z.record(z.string(), z.unknown())),
  strokes: z
    .array(
      z.object({
        id: z.string(),
        points: z.array(z.object({ x: z.number(), y: z.number() })),
        color: z.string(),
        width: z.number(),
      })
    )
    .optional(),
  viewport: z.object({
    x: z.number(),
    y: z.number(),
    zoom: z.number(),
  }),
  updatedAt: z.string(),
});

export const WhiteboardMetadataListSchema = z.array(
  z.object({
    id: z.number(),
    title: z.string(),
    nodes: z.number(),
    connectors: z.number(),
    lastEdited: z.string(),
  })
);

export function createSeedWhiteboardScene(id: number, title: string): WhiteboardScene {
  if (id === 1) {
    return {
      version: 1,
      id,
      title,
      viewport: { x: 40, y: 40, zoom: 1 },
      updatedAt: new Date().toISOString(),
      nodes: [
        {
          id: "wb-1-group",
          type: "groupNode",
          position: { x: 30, y: 20 },
          style: { width: 680, height: 370 },
          data: { title: "Local-First Architecture" },
        },
        {
          id: "wb-1-shape",
          type: "shapeNode",
          position: { x: 70, y: 80 },
          style: { width: 170, height: 76 },
          data: {
            label: "Tauri 2 Shell",
            shape: "pill",
            tone: "yellow",
          },
        },
        {
          id: "wb-1-text",
          type: "textNode",
          position: { x: 70, y: 190 },
          data: {
            label: "React Frontend",
            body: "Tiptap rich-text, Markdown workspace, and React Flow canvas.",
          },
        },
        {
          id: "wb-1-doc",
          type: "documentLinkNode",
          position: { x: 390, y: 75 },
          data: {
            documentId: 1,
            title: "Designing Calm Software",
            collection: "Architecture",
            summary: "Notes on quiet interfaces and progressive disclosure.",
          },
        },
        {
          id: "wb-1-md",
          type: "markdownLinkNode",
          position: { x: 390, y: 215 },
          data: {
            documentId: 2,
            title: "Rust IPC Bridge",
            collection: "Architecture",
            summary: "Async command handlers for Tauri v2.",
          },
        },
      ],
      edges: [
        {
          id: "e-1-2",
          source: "wb-1-text",
          target: "wb-1-doc",
          type: "labeledEdge",
          data: { label: "specs", directed: true, lineStyle: "solid" },
        },
        {
          id: "e-1-3",
          source: "wb-1-text",
          target: "wb-1-md",
          type: "labeledEdge",
          data: { label: "IPC", directed: true, lineStyle: "dashed" },
        },
      ],
    };
  }

  return {
    version: 1,
    id,
    title,
    viewport: { x: 60, y: 60, zoom: 1 },
    updatedAt: new Date().toISOString(),
    nodes: [
      {
        id: `wb-${id}-start`,
        type: "shapeNode",
        position: { x: 80, y: 110 },
        style: { width: 160, height: 74 },
        data: { label: "Start Here", shape: "pill", tone: "mint" },
      },
      {
        id: `wb-${id}-welcome`,
        type: "stickyNode",
        position: { x: 310, y: 95 },
        data: {
          text: `${title} — select any node or edge to edit it in the inspector.`,
          tone: "yellow",
        },
      },
    ],
    edges: [
      {
        id: `e-${id}-1`,
        source: `wb-${id}-start`,
        target: `wb-${id}-welcome`,
        type: "labeledEdge",
        data: { label: "next", directed: true, lineStyle: "solid" },
      },
    ],
  };
}
