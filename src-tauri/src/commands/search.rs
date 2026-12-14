use tauri::State;

use crate::errors::AppResult;
use crate::models::whiteboard::{SearchResultItem, TrashItem, WorkspaceStats};
use crate::services::search_service::SearchService;
use crate::state::AppState;

#[tauri::command]
pub async fn search_items(
    state: State<'_, AppState>,
    query: String,
) -> AppResult<Vec<SearchResultItem>> {
    SearchService::search(&state, &query).await
}

#[tauri::command]
pub async fn list_trash(state: State<'_, AppState>) -> AppResult<Vec<TrashItem>> {
    SearchService::list_trash(&state).await
}

#[tauri::command]
pub async fn restore_item(
    state: State<'_, AppState>,
    id: i64,
    item_type: String,
) -> AppResult<()> {
    SearchService::restore_item(&state, id, &item_type).await
}

#[tauri::command]
pub async fn permanently_delete_item(
    state: State<'_, AppState>,
    id: i64,
    item_type: String,
) -> AppResult<()> {
    SearchService::permanently_delete_item(&state, id, &item_type).await
}

#[tauri::command]
pub async fn get_workspace_stats(state: State<'_, AppState>) -> AppResult<WorkspaceStats> {
    SearchService::workspace_stats(&state).await
}
