use crate::errors::AppResult;
use crate::models::whiteboard::{SearchResultItem, TrashItem, WorkspaceStats};
use crate::repositories::search_repository::SearchRepository;
use crate::state::AppState;

pub struct SearchService;

impl SearchService {
    pub async fn search(state: &AppState, query: &str) -> AppResult<Vec<SearchResultItem>> {
        SearchRepository::search_fts(&state.pool, query).await
    }

    pub async fn list_trash(state: &AppState) -> AppResult<Vec<TrashItem>> {
        SearchRepository::list_trash(&state.pool).await
    }

    pub async fn restore_item(state: &AppState, id: i64, item_type: &str) -> AppResult<()> {
        SearchRepository::restore_item(&state.pool, id, item_type).await
    }

    pub async fn permanently_delete_item(
        state: &AppState,
        id: i64,
        item_type: &str,
    ) -> AppResult<()> {
        SearchRepository::permanently_delete_item(&state.pool, id, item_type).await
    }

    pub async fn workspace_stats(state: &AppState) -> AppResult<WorkspaceStats> {
        let vault_path = state.vault_dir.display().to_string();
        SearchRepository::workspace_stats(&state.pool, &vault_path).await
    }
}
