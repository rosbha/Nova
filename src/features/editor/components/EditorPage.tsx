import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useEditor, type Editor } from "@tiptap/react";
import { useDocumentStore } from "../../documents/stores/useDocumentStore";
import { useAutosave } from "../hooks/useAutosave";
import { createEditorExtensions } from "../extensions/EditorExtensions";
import type { OutlineHeading } from "../types/editor";
import { EditorHeader } from "./EditorHeader";
import { EditorToolbar } from "./EditorToolbar";
import { EditorContent } from "./EditorContent";
import { EditorBubbleMenu } from "./EditorBubbleMenu";
import { EditorOutline } from "./EditorOutline";

interface EditorPageProps {
  documentId: number;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onBackToDashboard: () => void;
  onNotify: (message: string) => void;
}

function extractOutlineHeadings(editor: Editor): OutlineHeading[] {
  const headings: OutlineHeading[] = [];
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === "heading") {
      const level = Number(node.attrs.level);
      if (level === 1 || level === 2 || level === 3) {
        const text = node.textContent.trim();
        if (text) {
          headings.push({
            id: `heading-${pos}`,
            level,
            text,
            pos: pos + 1,
          });
        }
      }
    }
  });
  return headings;
}

export function EditorPage({
  documentId,
  sidebarOpen,
  onToggleSidebar,
  onBackToDashboard,
  onNotify,
}: EditorPageProps) {
  const docMeta = useDocumentStore((s) =>
    s.documents.find((doc) => doc.id === documentId)
  );
  const loadRichTextDocument = useDocumentStore((s) => s.loadRichTextDocument);
  const saveRichTextDocument = useDocumentStore((s) => s.saveRichTextDocument);
  const toggleFavorite = useDocumentStore((s) => s.toggleFavorite);
  const duplicateDocument = useDocumentStore((s) => s.duplicateDocument);
  const deleteDocument = useDocumentStore((s) => s.deleteDocument);

  const [title, setTitle] = useState(docMeta?.title ?? "Untitled Document");
  const [showOutline, setShowOutline] = useState(true);
  const [headings, setHeadings] = useState<OutlineHeading[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setSelectionTick] = useState(0);

  const activeDocIdRef = useRef(documentId);
  const titleRef = useRef(title);
  const isHydratingRef = useRef(true);

  activeDocIdRef.current = documentId;
  titleRef.current = title;

  const extensions = useMemo(() => createEditorExtensions(), []);

  const handleSave = useCallback(
    async (payload: { docId: number; title: string; content: ReturnType<Editor["getJSON"]> }) => {
      await saveRichTextDocument(payload.docId, {
        title: payload.title,
        content: payload.content,
      });
    },
    [saveRichTextDocument]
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

  const editor = useEditor({
    extensions,
    content: { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: {
      attributes: {
        class: "nova-prosemirror",
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor: instance }) => {
      setHeadings(extractOutlineHeadings(instance));
      if (isHydratingRef.current) return;
      scheduleSave({
        docId: activeDocIdRef.current,
        title: titleRef.current,
        content: instance.getJSON(),
      });
    },
    onSelectionUpdate: () => {
      setSelectionTick((t) => (t + 1) % 10000);
    },
    onTransaction: () => {
      setSelectionTick((t) => (t + 1) % 10000);
    },
  });

  // Load document content whenever documentId changes
  useEffect(() => {
    if (!editor) return;
    let cancelled = false;

    async function load() {
      await flushSave();
      if (cancelled || !editor) return;

      setLoading(true);
      isHydratingRef.current = true;

      const loaded = await loadRichTextDocument(documentId);
      if (cancelled || !editor) return;

      const nextTitle = loaded?.title ?? docMeta?.title ?? "Untitled Document";
      setTitle(nextTitle);
      titleRef.current = nextTitle;

      if (loaded) {
        editor.commands.setContent(loaded.content, { emitUpdate: false });
      }
      setHeadings(extractOutlineHeadings(editor));
      resetAutosave(loaded?.updatedAt);

      isHydratingRef.current = false;
      setLoading(false);
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [documentId, editor, loadRichTextDocument, flushSave, resetAutosave]);

  // Flush pending save when leaving editor
  useEffect(() => {
    return () => {
      void flushSave();
    };
  }, [flushSave]);

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    titleRef.current = nextTitle;
    if (!editor || isHydratingRef.current) return;
    scheduleSave({
      docId: documentId,
      title: nextTitle,
      content: editor.getJSON(),
    });
  }

  function handleSelectHeading(pos: number) {
    if (!editor) return;
    editor.chain().focus().setTextSelection(pos).scrollIntoView().run();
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
    onNotify("Document deleted");
  }

  if (!docMeta) {
    return null;
  }

  return (
    <div className="editor-page">
      <EditorHeader
        title={title}
        collection={docMeta.collection}
        favorite={docMeta.favorite}
        lastEdited={docMeta.lastEdited}
        saveStatus={saveStatus}
        saveError={saveError}
        showOutline={showOutline}
        sidebarOpen={sidebarOpen}
        onTitleChange={handleTitleChange}
        onToggleFavorite={() => toggleFavorite(documentId)}
        onToggleOutline={() => setShowOutline((prev) => !prev)}
        onToggleSidebar={onToggleSidebar}
        onBack={() => void handleBack()}
        onDuplicate={() => void handleDuplicate()}
        onDelete={handleDelete}
        onRetrySave={() => void flushSave()}
      />

      {editor && <EditorToolbar editor={editor} />}

      <div className="editor-body">
        {loading || !editor ? (
          <div className="editor-loading">Loading document…</div>
        ) : (
          <>
            <EditorBubbleMenu editor={editor} />
            <EditorContent editor={editor} />
          </>
        )}

        {showOutline && (
          <EditorOutline
            headings={headings}
            onSelectHeading={handleSelectHeading}
            onClose={() => setShowOutline(false)}
          />
        )}
      </div>
    </div>
  );
}
