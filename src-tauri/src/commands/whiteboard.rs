use tauri::State;

use crate::errors::AppResult;
use crate::models::whiteboard::{WhiteboardItem, WhiteboardScene};
use crate::services::whiteboard_service::WhiteboardService;
use crate::state::AppState;

#[tauri::command]
pub async fn list_whiteboards(state: State<'_, AppState>) -> AppResult<Vec<WhiteboardItem>> {
    WhiteboardService::list_whiteboards(&state).await
}

#[tauri::command]
pub async fn save_whiteboards_index(
    state: State<'_, AppState>,
    whiteboards: Vec<WhiteboardItem>,
) -> AppResult<()> {
    WhiteboardService::save_whiteboards_index(&state, &whiteboards).await
}

#[tauri::command]
pub async fn load_whiteboard(state: State<'_, AppState>, id: i64) -> AppResult<WhiteboardScene> {
    WhiteboardService::load_whiteboard(&state, id).await
}

#[tauri::command]
pub async fn save_whiteboard(
    state: State<'_, AppState>,
    whiteboard: WhiteboardScene,
) -> AppResult<()> {
    WhiteboardService::save_whiteboard(&state, whiteboard).await
}

#[tauri::command]
pub async fn delete_whiteboard(state: State<'_, AppState>, id: i64) -> AppResult<()> {
    WhiteboardService::delete_whiteboard(&state, id).await
}
