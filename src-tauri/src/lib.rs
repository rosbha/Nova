mod commands;
mod database;
mod errors;
mod models;
mod repositories;
mod services;
mod state;
mod storage;

use tauri::Manager;
use tracing::info;
use tracing_subscriber::EnvFilter;

use crate::database::connection::create_sqlite_pool;
use crate::database::migrations::run_migrations;
use crate::state::AppState;

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

fn init_tracing() {
    let filter = EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info"));
    let _ = tracing_subscriber::fmt().with_env_filter(filter).try_init();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    init_tracing();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let app_data_dir = app
                .path()
                .app_data_dir()
                .expect("failed to resolve Tauri app data directory");

            let vault_dir = app_data_dir.join("vault");
            let db_path = app_data_dir.join("nova.db");

            let state = tauri::async_runtime::block_on(async move {
                let pool = create_sqlite_pool(&db_path)
                    .await
                    .expect("failed to initialize SQLite pool");
                run_migrations(&pool)
                    .await
                    .expect("failed to run SQLite migrations");

                tokio::fs::create_dir_all(vault_dir.join("documents"))
                    .await
                    .expect("failed to create documents directory");
                tokio::fs::create_dir_all(vault_dir.join("markdown"))
                    .await
                    .expect("failed to create markdown directory");
                tokio::fs::create_dir_all(vault_dir.join("whiteboards"))
                    .await
                    .expect("failed to create whiteboards directory");

                info!(vault = %vault_dir.display(), "Nova backend initialized");
                AppState { pool, vault_dir }
            });

            app.manage(state);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            greet,
            commands::document::list_documents,
            commands::document::save_documents_index,
            commands::document::list_collections,
            commands::document::save_collections,
            commands::document::load_document,
            commands::document::save_document,
            commands::document::load_markdown_document,
            commands::document::save_markdown_document,
            commands::document::delete_document,
            commands::whiteboard::list_whiteboards,
            commands::whiteboard::save_whiteboards_index,
            commands::whiteboard::load_whiteboard,
            commands::whiteboard::save_whiteboard,
            commands::whiteboard::delete_whiteboard,
            commands::search::search_items,
            commands::search::list_trash,
            commands::search::restore_item,
            commands::search::permanently_delete_item,
            commands::search::get_workspace_stats,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
