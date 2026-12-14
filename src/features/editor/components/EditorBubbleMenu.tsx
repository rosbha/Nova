import type { Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import {
  Bold,
  Code,
  Italic,
  Link as LinkIcon,
  Strikethrough,
  Underline as UnderlineIcon,
} from "lucide-react";

interface EditorBubbleMenuProps {
  editor: Editor;
}

export function EditorBubbleMenu({ editor }: EditorBubbleMenuProps) {
  function handleToggleLink() {
    if (editor.isActive("link")) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    const href = window.prompt("Enter link URL:");
    if (href && href.trim()) {
      editor.chain().focus().setLink({ href: href.trim() }).run();
    }
  }

  return (
    <BubbleMenu
      editor={editor}
      options={{ placement: "top", offset: 8 }}
      className="editor-bubble-menu"
    >
      <button
        type="button"
        className={`bubble-btn ${editor.isActive("bold") ? "is-active" : ""}`}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="Bold"
      >
        <Bold size={14} />
      </button>
      <button
        type="button"
        className={`bubble-btn ${editor.isActive("italic") ? "is-active" : ""}`}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        title="Italic"
      >
        <Italic size={14} />
      </button>
      <button
        type="button"
        className={`bubble-btn ${editor.isActive("underline") ? "is-active" : ""}`}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        title="Underline"
      >
        <UnderlineIcon size={14} />
      </button>
      <button
        type="button"
        className={`bubble-btn ${editor.isActive("strike") ? "is-active" : ""}`}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        title="Strikethrough"
      >
        <Strikethrough size={14} />
      </button>
      <button
        type="button"
        className={`bubble-btn ${editor.isActive("code") ? "is-active" : ""}`}
        onClick={() => editor.chain().focus().toggleCode().run()}
        title="Inline code"
      >
        <Code size={14} />
      </button>
      <button
        type="button"
        className={`bubble-btn ${editor.isActive("link") ? "is-active" : ""}`}
        onClick={handleToggleLink}
        title={editor.isActive("link") ? "Remove link" : "Add link"}
      >
        <LinkIcon size={14} />
      </button>
    </BubbleMenu>
  );
}
