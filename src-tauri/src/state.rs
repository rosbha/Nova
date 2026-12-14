use std::path::PathBuf;

use sqlx::SqlitePool;

#[derive(Clone)]
pub struct AppState {
    pub pool: SqlitePool,
    pub vault_dir: PathBuf,
}

impl AppState {
    pub fn documents_dir(&self) -> PathBuf {
        self.vault_dir.join("documents")
    }

    pub fn markdown_dir(&self) -> PathBuf {
        self.vault_dir.join("markdown")
    }

    pub fn whiteboards_dir(&self) -> PathBuf {
        self.vault_dir.join("whiteboards")
    }
}
