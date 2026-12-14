import { EditorContent as TiptapEditorContent, type Editor } from "@tiptap/react";

interface EditorContentProps {
  editor: Editor;
}

export function EditorContent({ editor }: EditorContentProps) {
  return (
    <div className="editor-writing-surface">
      <div className="editor-page-sheet">
        <TiptapEditorContent editor={editor} />
      </div>
    </div>
  );
}
