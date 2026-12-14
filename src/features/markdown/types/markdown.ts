import { z } from "zod";
import type { DocumentItem } from "../../../types";

export type MarkdownViewMode = "editor" | "preview" | "split";

export const MarkdownDocumentSchema = z.object({
  version: z.literal(1),
  id: z.number(),
  type: z.literal("markdown"),
  title: z.string(),
  collection: z.string(),
  favorite: z.boolean(),
  content: z.string(),
  updatedAt: z.string(),
});

export type MarkdownDocument = z.infer<typeof MarkdownDocumentSchema>;

export function createDefaultMarkdownContent(
  doc?: Pick<DocumentItem, "title" | "description">
): string {
  if (doc && doc.description && doc.description !== "A new space for your ideas...") {
    return `# ${doc.title}\n\n${doc.description}\n`;
  }
  return "";
}

export function extractDescriptionFromMarkdown(source: string, maxLength = 140): string {
  const cleaned = source
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[`*_~>\[\]()!|-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "A new space for your ideas...";
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
}
