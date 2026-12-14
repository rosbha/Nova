import { AlertCircle, Check, Clock, Loader2 } from "lucide-react";
import type { SaveStatus } from "../../documents/types/document";

interface EditorStatusProps {
  status: SaveStatus;
  errorMessage?: string | null;
  lastEdited: string;
  onRetrySave?: () => void;
}

export function EditorStatus({
  status,
  errorMessage,
  lastEdited,
  onRetrySave,
}: EditorStatusProps) {
  return (
    <div className="editor-status" aria-live="polite">
      {status === "saving" && (
        <span className="status-pill status-saving">
          <Loader2 size={13} className="spin-icon" />
          Saving…
        </span>
      )}

      {status === "unsaved" && (
        <span className="status-pill status-unsaved">
          <Clock size={13} />
          Unsaved changes
        </span>
      )}

      {status === "saved" && (
        <span className="status-pill status-saved">
          <Check size={13} />
          Saved
        </span>
      )}

      {status === "error" && (
        <button
          type="button"
          className="status-pill status-error"
          title={errorMessage ?? "Save failed. Click to retry."}
          onClick={onRetrySave}
        >
          <AlertCircle size={13} />
          Save failed · Retry
        </button>
      )}

      <span className="editor-last-edited" title="Last modified">
        Edited {lastEdited}
      </span>
    </div>
  );
}
