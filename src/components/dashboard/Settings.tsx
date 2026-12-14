import { useEffect, useState } from "react";
import { Database, FolderLock, HardDrive, ShieldCheck } from "lucide-react";
import { workspaceApi, type WorkspaceStats } from "../../services/search-api";

export function Settings() {
  const [stats, setStats] = useState<WorkspaceStats | null>(null);

  useEffect(() => {
    void workspaceApi.getWorkspaceStats().then(setStats);
  }, []);

  return (
    <section className="dashboard-section">
      <div className="section-heading">
        <h2>Local-First Storage &amp; Diagnostics</h2>
        <span>SQLite WAL · FTS5 · SHA-256</span>
      </div>

      <div className="document-grid">
        <article className="document-card">
          <div className="document-card-heading">
            <HardDrive size={16} className="accent-icon" />
            <strong>Vault Location</strong>
          </div>
          <p>{stats?.vaultPath ?? "Browser dev fallback (nova:dev:*)"}</p>
        </article>

        <article className="document-card">
          <div className="document-card-heading">
            <Database size={16} className="accent-icon" />
            <strong>Indexed Content</strong>
          </div>
          <p>
            {stats
              ? `${stats.documentCount} docs · ${stats.markdownCount} markdown · ${stats.whiteboardCount} whiteboards`
              : "Run in Tauri desktop mode for SQLite FTS5 stats."}
          </p>
        </article>

        <article className="document-card">
          <div className="document-card-heading">
            <ShieldCheck size={16} className="accent-icon" />
            <strong>File Integrity</strong>
          </div>
          <p>Atomic temporary writes with SHA-256 checksum verification enabled.</p>
        </article>

        <article className="document-card">
          <div className="document-card-heading">
            <FolderLock size={16} className="accent-icon" />
            <strong>Collections &amp; Trash</strong>
          </div>
          <p>
            {stats
              ? `${stats.collectionCount} collections · ${stats.trashCount} items in trash`
              : "Local vault storage active."}
          </p>
        </article>
      </div>
    </section>
  );
}
