import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

interface MarkdownPreviewPaneProps {
  source: string;
}

export function MarkdownPreviewPane({ source }: MarkdownPreviewPaneProps) {
  return (
    <div className="md-preview-pane">
      {source.trim() ? (
        <article className="md-preview-content nova-prosemirror">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
          >
            {source}
          </ReactMarkdown>
        </article>
      ) : (
        <div className="md-preview-empty">
          Nothing to preview yet. Switch to Editor or Split view to start writing Markdown.
        </div>
      )}
    </div>
  );
}
