import { Beer, GitPullRequest, Minus, Square, X } from "lucide-react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { openUrl } from "@tauri-apps/plugin-opener";

const LINKS = {
  github: "https://github.com/rosbha/Nova",
  beer: "https://github.com/rosbha/Nova",
  contribute: "https://github.com/rosbha/Nova/blob/main/CONTRIBUTING.md",
};

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

async function openExternal(url: string) {
  if (isTauriRuntime()) {
    try {
      await openUrl(url);
      return;
    } catch {
      // Fallback to window.open
    }
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

export function TitleBar() {
  async function handleMinimize() {
    if (!isTauriRuntime()) return;
    await getCurrentWindow().minimize();
  }

  async function handleToggleMaximize() {
    if (!isTauriRuntime()) return;
    await getCurrentWindow().toggleMaximize();
  }

  async function handleClose() {
    if (!isTauriRuntime()) return;
    await getCurrentWindow().close();
  }

  return (
    <div className="nova-titlebar" data-tauri-drag-region>
      <div className="titlebar-window-controls">
        <button
          type="button"
          className="titlebar-win-btn is-close"
          onClick={() => void handleClose()}
          title="Close"
          aria-label="Close window"
        >
          <X size={12} />
        </button>
        <button
          type="button"
          className="titlebar-win-btn"
          onClick={() => void handleMinimize()}
          title="Minimize"
          aria-label="Minimize window"
        >
          <Minus size={12} />
        </button>
        <button
          type="button"
          className="titlebar-win-btn"
          onClick={() => void handleToggleMaximize()}
          title="Maximize"
          aria-label="Maximize window"
        >
          <Square size={10} />
        </button>
      </div>

      <div className="titlebar-title" data-tauri-drag-region>
        Nova
      </div>

      <div className="titlebar-links">
        <button
          type="button"
          className="titlebar-link-btn"
          onClick={() => void openExternal(LINKS.github)}
          title="View on GitHub"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
          </svg>
          <span>GitHub</span>
        </button>
        <button
          type="button"
          className="titlebar-link-btn is-beer"
          onClick={() => void openExternal(LINKS.beer)}
          title="Buy me a momo"
        >
          <Beer size={13} />
          <span>Buy me a momo</span>
        </button>
        <button
          type="button"
          className="titlebar-link-btn"
          onClick={() => void openExternal(LINKS.contribute)}
          title="Contribute to Nova"
        >
          <GitPullRequest size={13} />
          <span>Contribute</span>
        </button>
      </div>
    </div>
  );
}
