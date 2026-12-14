use chrono::Utc;
use sqlx::{Row, SqlitePool};
use uuid::Uuid;

use crate::errors::AppResult;
use crate::models::whiteboard::WhiteboardItem;

pub struct WhiteboardRepository;

impl WhiteboardRepository {
    pub async fn list_active(pool: &SqlitePool) -> AppResult<Vec<WhiteboardItem>> {
        let rows = sqlx::query(
            r#"
            SELECT id, title, node_count, connector_count, last_edited, collection
            FROM whiteboards
            WHERE deleted_at IS NULL
            ORDER BY updated_at DESC, id DESC
            "#,
        )
        .fetch_all(pool)
        .await?;

        Ok(rows
            .into_iter()
            .map(|r| WhiteboardItem {
                id: r.get("id"),
                title: r.get("title"),
                nodes: r.get("node_count"),
                connectors: r.get("connector_count"),
                last_edited: r.get("last_edited"),
                collection: r.get("collection"),
            })
            .collect())
    }

    pub async fn sync_index(pool: &SqlitePool, items: &[WhiteboardItem]) -> AppResult<()> {
        let now = Utc::now().to_rfc3339();
        let mut tx = pool.begin().await?;

        let existing = sqlx::query("SELECT id FROM whiteboards WHERE deleted_at IS NULL")
            .fetch_all(&mut *tx)
            .await?;
        let incoming_ids: std::collections::HashSet<i64> = items.iter().map(|i| i.id).collect();

        for row in existing {
            let id: i64 = row.get("id");
            if !incoming_ids.contains(&id) {
                sqlx::query("UPDATE whiteboards SET deleted_at = ? WHERE id = ?")
                    .bind(&now)
                    .bind(id)
                    .execute(&mut *tx)
                    .await?;
                sqlx::query("DELETE FROM fts_items WHERE item_id = ? AND item_type = 'whiteboard'")
                    .bind(id)
                    .execute(&mut *tx)
                    .await?;
            }
        }

        for item in items {
            let uuid = Uuid::new_v4().to_string();
            sqlx::query(
                r#"
                INSERT INTO whiteboards (id, uuid, title, node_count, connector_count, collection, deleted_at, last_edited, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    title = excluded.title,
                    node_count = excluded.node_count,
                    connector_count = excluded.connector_count,
                    collection = excluded.collection,
                    deleted_at = NULL,
                    last_edited = excluded.last_edited,
                    updated_at = excluded.updated_at
                "#,
            )
            .bind(item.id)
            .bind(uuid)
            .bind(&item.title)
            .bind(item.nodes)
            .bind(item.connectors)
            .bind(&item.collection)
            .bind(&item.last_edited)
            .bind(&now)
            .execute(&mut *tx)
            .await?;
        }

        tx.commit().await?;
        Ok(())
    }

    pub async fn upsert_scene_record(
        pool: &SqlitePool,
        id: i64,
        title: &str,
        node_count: i64,
        connector_count: i64,
        scene_path: &str,
        checksum: &str,
        updated_at: &str,
    ) -> AppResult<()> {
        let uuid = Uuid::new_v4().to_string();
        sqlx::query(
            r#"
            INSERT INTO whiteboards (
                id, uuid, title, node_count, connector_count, deleted_at,
                scene_path, checksum, last_edited, updated_at
            )
            VALUES (?, ?, ?, ?, ?, NULL, ?, ?, 'Just now', ?)
            ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                node_count = excluded.node_count,
                connector_count = excluded.connector_count,
                deleted_at = NULL,
                scene_path = excluded.scene_path,
                checksum = excluded.checksum,
                last_edited = 'Just now',
                updated_at = excluded.updated_at
            "#,
        )
        .bind(id)
        .bind(uuid)
        .bind(title)
        .bind(node_count)
        .bind(connector_count)
        .bind(scene_path)
        .bind(checksum)
        .bind(updated_at)
        .execute(pool)
        .await?;

        Ok(())
    }

    pub async fn get_file_meta(pool: &SqlitePool, id: i64) -> AppResult<Option<(String, String)>> {
        let row = sqlx::query(
            "SELECT scene_path, checksum FROM whiteboards WHERE id = ? AND deleted_at IS NULL",
        )
        .bind(id)
        .fetch_optional(pool)
        .await?;

        Ok(row.map(|r| (r.get("scene_path"), r.get("checksum"))))
    }

    pub async fn soft_delete(pool: &SqlitePool, id: i64) -> AppResult<()> {
        let now = Utc::now().to_rfc3339();
        sqlx::query("UPDATE whiteboards SET deleted_at = ? WHERE id = ?")
            .bind(&now)
            .bind(id)
            .execute(pool)
            .await?;
        sqlx::query("DELETE FROM fts_items WHERE item_id = ? AND item_type = 'whiteboard'")
            .bind(id)
            .execute(pool)
            .await?;
        Ok(())
    }
}
