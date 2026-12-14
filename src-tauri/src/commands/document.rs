use tauri::State;

use crate::errors::AppResult;
use crate::models::document::{DocumentItem, MarkdownDocument, RichTextDocument};
use crate::services::document_service::DocumentService;
use crate::state::AppState;

#[tauri::command]
pub async fn list_documents(state: State<'_, AppState>) -> AppResult<Vec<DocumentItem>> {
    DocumentService::list_documents(&state).await
}

#[tauri::command]
pub async fn save_documents_index(
    state: State<'_, AppState>,
    documents: Vec<DocumentItem>,
) -> AppResult<()> {
    DocumentService::save_documents_index(&state, &documents).await
}

#[tauri::command]
pub async fn list_collections(state: State<'_, AppState>) -> AppResult<Vec<String>> {
    DocumentService::list_collections(&state).await
}

#[tauri::command]
pub async fn save_collections(
    state: State<'_, AppState>,
    collections: Vec<String>,
) -> AppResult<()> {
    DocumentService::save_collections(&state, &collections).await
}

#[tauri::command]
pub async fn load_document(state: State<'_, AppState>, id: i64) -> AppResult<RichTextDocument> {
    DocumentService::load_rich_text(&state, id).await
}

#[tauri::command]
pub async fn save_document(
    state: State<'_, AppState>,
    document: RichTextDocument,
) -> AppResult<()> {
    DocumentService::save_rich_text(&state, document).await
}

#[tauri::command]
pub async fn load_markdown_document(
    state: State<'_, AppState>,
    id: i64,
) -> AppResult<MarkdownDocument> {
    DocumentService::load_markdown(&state, id).await
}

#[tauri::command]
pub async fn save_markdown_document(
    state: State<'_, AppState>,
    document: MarkdownDocument,
) -> AppResult<()> {
    DocumentService::save_markdown(&state, document).await
}

#[tauri::command]
pub async fn delete_document(state: State<'_, AppState>, id: i64) -> AppResult<()> {
    DocumentService::delete_document(&state, id).await
}
