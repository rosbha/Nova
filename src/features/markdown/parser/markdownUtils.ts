export type MarkdownFormatAction =
  | "h1"
  | "h2"
  | "h3"
  | "bold"
  | "italic"
  | "strike"
  | "code"
  | "codeblock"
  | "ul"
  | "ol"
  | "task"
  | "quote"
  | "link"
  | "image"
  | "table"
  | "hr";

export function applyMarkdownFormat(
  textarea: HTMLTextAreaElement,
  action: MarkdownFormatAction,
  onChange: (nextValue: string) => void
) {
  const { selectionStart, selectionEnd, value } = textarea;
  const selected = value.slice(selectionStart, selectionEnd);

  let replacement = "";
  let nextCursorStart = selectionStart;
  let nextCursorEnd = selectionEnd;

  const lineStart = value.lastIndexOf("\n", selectionStart - 1) + 1;

  switch (action) {
    case "h1":
    case "h2":
    case "h3": {
      const prefix = action === "h1" ? "# " : action === "h2" ? "## " : "### ";
      const text = selected || "Heading";
      replacement = `${value.slice(lineStart, selectionStart) ? "\n" : ""}${prefix}${text}`;
      nextCursorStart = selectionStart + replacement.length - text.length;
      nextCursorEnd = selectionStart + replacement.length;
      break;
    }
    case "bold": {
      const inner = selected || "bold text";
      replacement = `**${inner}**`;
      nextCursorStart = selectionStart + 2;
      nextCursorEnd = nextCursorStart + inner.length;
      break;
    }
    case "italic": {
      const inner = selected || "italic text";
      replacement = `*${inner}*`;
      nextCursorStart = selectionStart + 1;
      nextCursorEnd = nextCursorStart + inner.length;
      break;
    }
    case "strike": {
      const inner = selected || "strikethrough";
      replacement = `~~${inner}~~`;
      nextCursorStart = selectionStart + 2;
      nextCursorEnd = nextCursorStart + inner.length;
      break;
    }
    case "code": {
      const inner = selected || "code";
      replacement = `\`${inner}\``;
      nextCursorStart = selectionStart + 1;
      nextCursorEnd = nextCursorStart + inner.length;
      break;
    }
    case "codeblock": {
      const inner = selected || "const example = true;";
      replacement = `\n\`\`\`ts\n${inner}\n\`\`\`\n`;
      nextCursorStart = selectionStart + 7;
      nextCursorEnd = nextCursorStart + inner.length;
      break;
    }
    case "ul": {
      const inner = selected || "List item";
      replacement = `${value.slice(lineStart, selectionStart) ? "\n" : ""}- ${inner}`;
      nextCursorStart = selectionStart + replacement.length - inner.length;
      nextCursorEnd = selectionStart + replacement.length;
      break;
    }
    case "ol": {
      const inner = selected || "First item";
      replacement = `${value.slice(lineStart, selectionStart) ? "\n" : ""}1. ${inner}`;
      nextCursorStart = selectionStart + replacement.length - inner.length;
      nextCursorEnd = selectionStart + replacement.length;
      break;
    }
    case "task": {
      const inner = selected || "Task item";
      replacement = `${value.slice(lineStart, selectionStart) ? "\n" : ""}- [ ] ${inner}`;
      nextCursorStart = selectionStart + replacement.length - inner.length;
      nextCursorEnd = selectionStart + replacement.length;
      break;
    }
    case "quote": {
      const inner = selected || "Blockquote";
      replacement = `${value.slice(lineStart, selectionStart) ? "\n" : ""}> ${inner}`;
      nextCursorStart = selectionStart + replacement.length - inner.length;
      nextCursorEnd = selectionStart + replacement.length;
      break;
    }
    case "link": {
      const label = selected || "link text";
      replacement = `[${label}](https://example.com)`;
      nextCursorStart = selectionStart + label.length + 3;
      nextCursorEnd = replacement.length - 1 + selectionStart;
      break;
    }
    case "image": {
      const alt = selected || "alt text";
      replacement = `![${alt}](https://example.com/image.png)`;
      nextCursorStart = selectionStart + alt.length + 4;
      nextCursorEnd = replacement.length - 1 + selectionStart;
      break;
    }
    case "table": {
      replacement =
        "\n| Column 1 | Column 2 | Column 3 |\n| --- | --- | --- |\n| Cell 1 | Cell 2 | Cell 3 |\n";
      nextCursorStart = selectionStart + replacement.length;
      nextCursorEnd = nextCursorStart;
      break;
    }
    case "hr": {
      replacement = "\n---\n";
      nextCursorStart = selectionStart + replacement.length;
      nextCursorEnd = nextCursorStart;
      break;
    }
  }

  const nextValue =
    value.slice(0, selectionStart) + replacement + value.slice(selectionEnd);
  onChange(nextValue);

  requestAnimationFrame(() => {
    textarea.focus();
    textarea.setSelectionRange(nextCursorStart, nextCursorEnd);
  });
}

export function handleMarkdownEditorKeyDown(
  e: React.KeyboardEvent<HTMLTextAreaElement>,
  onChange: (nextValue: string) => void
) {
  const textarea = e.currentTarget;
  const { selectionStart, selectionEnd, value } = textarea;

  // Ctrl+B / Ctrl+I shortcuts
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
    if (e.key.toLowerCase() === "b") {
      e.preventDefault();
      applyMarkdownFormat(textarea, "bold", onChange);
      return;
    }
    if (e.key.toLowerCase() === "i") {
      e.preventDefault();
      applyMarkdownFormat(textarea, "italic", onChange);
      return;
    }
  }

  // Tab indentation (2 spaces)
  if (e.key === "Tab" && !e.shiftKey) {
    e.preventDefault();
    const nextValue =
      value.slice(0, selectionStart) + "  " + value.slice(selectionEnd);
    onChange(nextValue);
    requestAnimationFrame(() => {
      textarea.setSelectionRange(selectionStart + 2, selectionStart + 2);
    });
    return;
  }

  // Smart Enter continuation for lists, task items, and blockquotes
  if (e.key === "Enter" && !e.shiftKey && selectionStart === selectionEnd) {
    const lineStart = value.lastIndexOf("\n", selectionStart - 1) + 1;
    const currentLine = value.slice(lineStart, selectionStart);

    const taskMatch = currentLine.match(/^(\s*)- \[(?: |x|X)\] (.*)$/);
    const ulMatch = currentLine.match(/^(\s*)([-*]) (.*)$/);
    const olMatch = currentLine.match(/^(\s*)(\d+)\. (.*)$/);
    const quoteMatch = currentLine.match(/^(\s*> )(.*)$/);

    if (taskMatch) {
      e.preventDefault();
      if (!taskMatch[2].trim()) {
        // Exit empty task item
        const nextValue = value.slice(0, lineStart) + value.slice(selectionStart);
        onChange(nextValue);
        requestAnimationFrame(() => textarea.setSelectionRange(lineStart, lineStart));
      } else {
        const prefix = `\n${taskMatch[1]}- [ ] `;
        const nextValue = value.slice(0, selectionStart) + prefix + value.slice(selectionEnd);
        onChange(nextValue);
        const pos = selectionStart + prefix.length;
        requestAnimationFrame(() => textarea.setSelectionRange(pos, pos));
      }
      return;
    }

    if (ulMatch) {
      e.preventDefault();
      if (!ulMatch[3].trim()) {
        const nextValue = value.slice(0, lineStart) + value.slice(selectionStart);
        onChange(nextValue);
        requestAnimationFrame(() => textarea.setSelectionRange(lineStart, lineStart));
      } else {
        const prefix = `\n${ulMatch[1]}${ulMatch[2]} `;
        const nextValue = value.slice(0, selectionStart) + prefix + value.slice(selectionEnd);
        onChange(nextValue);
        const pos = selectionStart + prefix.length;
        requestAnimationFrame(() => textarea.setSelectionRange(pos, pos));
      }
      return;
    }

    if (olMatch) {
      e.preventDefault();
      if (!olMatch[3].trim()) {
        const nextValue = value.slice(0, lineStart) + value.slice(selectionStart);
        onChange(nextValue);
        requestAnimationFrame(() => textarea.setSelectionRange(lineStart, lineStart));
      } else {
        const nextNum = Number(olMatch[2]) + 1;
        const prefix = `\n${olMatch[1]}${nextNum}. `;
        const nextValue = value.slice(0, selectionStart) + prefix + value.slice(selectionEnd);
        onChange(nextValue);
        const pos = selectionStart + prefix.length;
        requestAnimationFrame(() => textarea.setSelectionRange(pos, pos));
      }
      return;
    }

    if (quoteMatch) {
      e.preventDefault();
      if (!quoteMatch[2].trim()) {
        const nextValue = value.slice(0, lineStart) + value.slice(selectionStart);
        onChange(nextValue);
        requestAnimationFrame(() => textarea.setSelectionRange(lineStart, lineStart));
      } else {
        const prefix = `\n${quoteMatch[1]}`;
        const nextValue = value.slice(0, selectionStart) + prefix + value.slice(selectionEnd);
        onChange(nextValue);
        const pos = selectionStart + prefix.length;
        requestAnimationFrame(() => textarea.setSelectionRange(pos, pos));
      }
    }
  }
}
