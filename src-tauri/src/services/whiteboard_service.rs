use tracing::info;

use crate::errors::{AppError, AppResult};
use crate::models::whiteboard::{WhiteboardItem, WhiteboardScene};
use crate::repositories::search_repository::SearchRepository;
use crate::repositories::whiteboard_repository::WhiteboardRepository;
use crate::state::AppState;
use crate::storage::atomic_write::{atomic_write_bytes, read_verified_bytes};

pub struct WhiteboardService;

fn extract_scene_text(scene: &WhiteboardScene) -> String {
    let mut parts = Vec::new();
    for node in &scene.nodes {
        if let Some(data) = node.get("data").and_then(|d| d.as_object()) {
            for key in ["label", "body", "text", "title", "caption", "summary"] {
                if let Some(val) = data.get(key).and_then(|v| v.as_str()) {
                    if !val.trim().is_empty() {
                        parts.push(val.trim().to_string());
                    }
                }
            }
        }
    }
    parts.join(" ")
}

impl WhiteboardService {
    pub async fn list_whiteboards(state: &AppState) -> AppResult<Vec<WhiteboardItem>> {
        WhiteboardRepository::list_active(&state.pool).await
    }

    pub async fn save_whiteboards_index(
        state: &AppState,
        items: &[WhiteboardItem],
    ) -> AppResult<()> {
        WhiteboardRepository::sync_index(&state.pool, items).await
    }

    pub async fn load_whiteboard(state: &AppState, id: i64) -> AppResult<WhiteboardScene> {
        let meta = WhiteboardRepository::get_file_meta(&state.pool, id).await?;
        let (rel_path, checksum) = meta
            .ok_or_else(|| AppError::NotFound(format!("Whiteboard {} not found", id)))?;

        let path = if rel_path.is_empty() {
            state.whiteboards_dir().join(format!("{}.json", id))
        } else {
            state.vault_dir.join(rel_path)
        };

        let bytes = read_verified_bytes(&path, Some(&checksum)).await?;
        let scene: WhiteboardScene = serde_json::from_slice(&bytes)?;
        Ok(scene)
    }

    pub async fn save_whiteboard(state: &AppState, scene: WhiteboardScene) -> AppResult<()> {
        let rel_path = format!("whiteboards/{}.json", scene.id);
        let full_path = state.vault_dir.join(&rel_path);
        let bytes = serde_json::to_vec_pretty(&scene)?;
        let checksum = atomic_write_bytes(&full_path, &bytes).await?;

        let node_count = scene.nodes.len() as i64;
        let connector_count = scene.edges.len() as i64;

        WhiteboardRepository::upsert_scene_record(
            &state.pool,
            scene.id,
            &scene.title,
            node_count,
            connector_count,
            &rel_path,
            &checksum,
            &scene.updated_at,
        )
        .await?;

        let body = extract_scene_text(&scene);
        SearchRepository::upsert_fts(
            &state.pool,
            scene.id,
            "whiteboard",
            &scene.title,
            "Whiteboards",
            &body,
        )
        .await?;

        info!(id = scene.id, title = %scene.title, "Saved whiteboard scene");
        Ok(())
    }

    pub async fn delete_whiteboard(state: &AppState, id: i64) -> AppResult<()> {
        WhiteboardRepository::soft_delete(&state.pool, id).await?;
        info!(id = id, "Moved whiteboard to trash");
        Ok(())
    }
}
