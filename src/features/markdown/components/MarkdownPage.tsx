import { useCallback, useEffect, useRef, useState } from "react";
import { useDocumentStore } from "../../documents/stores/useDocumentStore";
import { useAutosave } from "../../editor/hooks/useAutosave";
import { EditorHeader } from "../../editor/components/EditorHeader";
import type { MarkdownViewMode } from "../types/markdown";
import { applyMarkdownFormat, type MarkdownFormatAction } from "../parser/markdownUtils";
import { MarkdownToolbar } from "./MarkdownToolbar";
import { MarkdownEditorPane } from "./MarkdownEditorPane";
import { MarkdownPreviewPane } from "./MarkdownPreviewPane";

interface MarkdownPageProps {
  documentId: number;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onBackToDashboard: () => void;
  onNotify: (message: string) => void;
}

export function MarkdownPage({
  documentId,
  sidebarOpen,
  onToggleSidebar,
  onBackToDashboard,
  onNotify,
}: MarkdownPageProps) {
  const docMeta = useDocumentStore((s) =>
    s.documents.find((doc) => doc.id === documentId)
  );
  const loadMarkdownDocument = useDocumentStore((s) => s.loadMarkdownDocument);
  const saveMarkdownDocument = useDocumentStore((s) => s.saveMarkdownDocument);
  const toggleFavorite = useDocumentStore((s) => s.toggleFavorite);
  const duplicateDocument = useDocumentStore((s) => s.duplicateDocument);
  const deleteDocument = useDocumentStore((s) => s.deleteDocument);

  const [title, setTitle] = useState(docMeta?.title ?? "Untitled Markdown");
  const [source, setSource] = useState("");
  const [viewMode, setViewMode] = useState<MarkdownViewMode>("split");
  const [loading, setLoading] = useState(true);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const isHydratingRef = useRef(true);

  const handleSave = useCallback(
    async (payload: { docId: number; title: string; content: string }) => {
      await saveMarkdownDocument(payload.docId, {
        title: payload.title,
        content: payload.content,
      });
    },
    [saveMarkdownDocument]
  );

  const {
    status: saveStatus,
    errorMessage: saveError,
    scheduleSave,
    flushSave,
    reset: resetAutosave,
  } = useAutosave({
    onSave: handleSave,
    debounceMs: 500,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      await flushSave();
      if (cancelled) return;

      setLoading(true);
      isHydratingRef.current = true;

      const loaded = await loadMarkdownDocument(documentId);
      if (cancelled) return;

      setTitle(loaded?.title ?? docMeta?.title ?? "Untitled Markdown");
      setSource(loaded?.content ?? "");
      resetAutosave(loaded?.updatedAt);

      isHydratingRef.current = false;
      setLoading(false);
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [documentId, loadMarkdownDocument, flushSave, resetAutosave]);

  useEffect(() => {
    return () => {
      void flushSave();
    };
  }, [flushSave]);

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (isHydratingRef.current) return;
    scheduleSave({
      docId: documentId,
      title: nextTitle,
      content: source,
    });
  }

  function handleSourceChange(nextSource: string) {
    setSource(nextSource);
    if (isHydratingRef.current) return;
    scheduleSave({
      docId: documentId,
      title,
      content: nextSource,
    });
  }

  function handleFormat(action: MarkdownFormatAction) {
    if (!textareaRef.current) return;
    applyMarkdownFormat(textareaRef.current, action, handleSourceChange);
  }

  async function handleImportFile(file: File) {
    const text = await file.text();
    const baseName = file.name.replace(/\.(md|markdown|txt)$/i, "").trim();
    const nextTitle = baseName || title;
    setTitle(nextTitle);
    setSource(text);
    scheduleSave({
      docId: documentId,
      title: nextTitle,
      content: text,
    });
    onNotify(`Imported ${file.name}`);
  }

  function handleExportFile() {
    const safeName = (title.trim() || "untitled").replace(/[^a-z0-9-_]+/gi, "-");
    const blob = new Blob([source], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${safeName}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(`Exported ${safeName}.md`);
  }

  async function handleCopyMarkdown() {
    try {
      await navigator.clipboard.writeText(source);
      onNotify("Copied Markdown to clipboard");
    } catch {
      onNotify("Unable to access clipboard");
    }
  }

  async function handleBack() {
    await flushSave();
    onBackToDashboard();
  }

  async function handleDuplicate() {
    await flushSave();
    const copy = await duplicateDocument(documentId);
    if (copy) {
      onNotify(`Duplicated "${copy.title}"`);
    }
  }

  function handleDelete() {
    deleteDocument(documentId);
    onNotify("Markdown document deleted");
  }

  if (!docMeta) {
    return null;
  }

  return (
    <div className="editor-page">
      <EditorHeader
        title={title}
        badge=".md"
        collection={docMeta.collection}
        favorite={docMeta.favorite}
        lastEdited={docMeta.lastEdited}
        saveStatus={saveStatus}
        saveError={saveError}
        hideOutlineToggle
        sidebarOpen={sidebarOpen}
        onTitleChange={handleTitleChange}
        onToggleFavorite={() => toggleFavorite(documentId)}
        onToggleSidebar={onToggleSidebar}
        onBack={() => void handleBack()}
        onDuplicate={() => void handleDuplicate()}
        onDelete={handleDelete}
        onRetrySave={() => void flushSave()}
      />

      <MarkdownToolbar
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        onFormat={handleFormat}
        onImportFile={(file) => void handleImportFile(file)}
        onExportFile={handleExportFile}
        onCopyMarkdown={() => void handleCopyMarkdown()}
      />

      <div className="md-body">
        {loading ? (
          <div className="editor-loading">Loading Markdown document…</div>
        ) : (
          <div className={`md-workspace mode-${viewMode}`}>
            {(viewMode === "editor" || viewMode === "split") && (
              <MarkdownEditorPane
                value={source}
                onChange={handleSourceChange}
                textareaRef={textareaRef}
              />
            )}
            {(viewMode === "preview" || viewMode === "split") && (
              <MarkdownPreviewPane source={source} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
