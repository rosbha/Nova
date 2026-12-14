import { useMemo, useRef } from "react";
import { handleMarkdownEditorKeyDown } from "../parser/markdownUtils";

interface MarkdownEditorPaneProps {
  value: string;
  onChange: (nextValue: string) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}

export function MarkdownEditorPane({
  value,
  onChange,
  textareaRef,
}: MarkdownEditorPaneProps) {
  const gutterRef = useRef<HTMLDivElement>(null);

  const lineCount = useMemo(() => {
    return Math.max(1, value.split("\n").length);
  }, [value]);

  function handleScroll() {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }

  return (
    <div className="md-editor-pane">
      <div className="md-gutter" ref={gutterRef} aria-hidden="true">
        {Array.from({ length: lineCount }, (_, index) => (
          <div key={index} className="md-line-number">
            {index + 1}
          </div>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        className="md-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => handleMarkdownEditorKeyDown(e, onChange)}
        onScroll={handleScroll}
        placeholder="Write Markdown here… (# Heading, **bold**, - [ ] task, ```code```)"
        spellCheck={false}
        aria-label="Markdown source editor"
      />
    </div>
  );
}
