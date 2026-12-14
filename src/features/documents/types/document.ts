import { z } from "zod";
import type { JSONContent } from "@tiptap/react";
import type { DocumentItem } from "../../../types";

export type SaveStatus = "saved" | "unsaved" | "saving" | "error";

export const JSONContentSchema: z.ZodType<JSONContent> = z.lazy(() =>
  z
    .object({
      type: z.string().optional(),
      attrs: z.record(z.string(), z.unknown()).optional(),
      content: z.array(JSONContentSchema).optional(),
      marks: z
        .array(
          z
            .object({
              type: z.string(),
              attrs: z.record(z.string(), z.unknown()).optional(),
            })
            .passthrough()
        )
        .optional(),
      text: z.string().optional(),
    })
    .passthrough()
);

export const RichTextDocumentSchema = z.object({
  version: z.literal(1),
  id: z.number(),
  type: z.literal("document"),
  title: z.string(),
  collection: z.string(),
  favorite: z.boolean(),
  content: JSONContentSchema,
  updatedAt: z.string(),
});

export type RichTextDocument = z.infer<typeof RichTextDocumentSchema>;

export const DocumentMetadataListSchema = z.array(
  z.object({
    id: z.number(),
    title: z.string(),
    description: z.string(),
    lastEdited: z.string(),
    type: z.enum(["document", "markdown"]),
    collection: z.string(),
    favorite: z.boolean(),
  })
);

export function createDefaultRichTextContent(doc?: Pick<DocumentItem, "title" | "description">): JSONContent {
  if (doc && doc.description && doc.description !== "A new space for your ideas...") {
    return {
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 1 },
          content: [{ type: "text", text: doc.title }],
        },
        {
          type: "paragraph",
          content: [{ type: "text", text: doc.description }],
        },
      ],
    };
  }

  return {
    type: "doc",
    content: [
      {
        type: "paragraph",
      },
    ],
  };
}

export function extractPlainTextFromJSON(node: JSONContent | undefined): string {
  if (!node) return "";
  if (typeof node.text === "string") return node.text;
  if (!Array.isArray(node.content)) return "";
  return node.content.map(extractPlainTextFromJSON).filter(Boolean).join(" ");
}

export function extractDescriptionFromJSON(content: JSONContent, maxLength = 140): string {
  const text = extractPlainTextFromJSON(content).replace(/\s+/g, " ").trim();
  if (!text) return "A new space for your ideas...";
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

export function formatRelativeTime(isoDate: string): string {
  const timestamp = Date.parse(isoDate);
  if (Number.isNaN(timestamp)) return "Just now";
  const diffMs = Date.now() - timestamp;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 45) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return "Yesterday";
  return `${diffDay}d`;
}
