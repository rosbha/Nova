use chrono::Utc;
use sqlx::{Row, SqlitePool};
use uuid::Uuid;

use crate::errors::AppResult;
use crate::models::document::DocumentItem;

pub struct DocumentRepository;

impl DocumentRepository {
    pub async fn list_active(pool: &SqlitePool) -> AppResult<Vec<DocumentItem>> {
        let rows = sqlx::query(
            r#"
            SELECT id, title, description, last_edited, doc_type, collection, favorite
            FROM documents
            WHERE deleted_at IS NULL
            ORDER BY updated_at DESC, id DESC
            "#,
        )
        .fetch_all(pool)
        .await?;

        Ok(rows
            .into_iter()
            .map(|r| DocumentItem {
                id: r.get("id"),
                title: r.get("title"),
                description: r.get("description"),
                last_edited: r.get("last_edited"),
                doc_type: r.get("doc_type"),
                collection: r.get("collection"),
                favorite: r.get::<i64, _>("favorite") != 0,
            })
            .collect())
    }

    pub async fn sync_index(pool: &SqlitePool, items: &[DocumentItem]) -> AppResult<()> {
        let now = Utc::now().to_rfc3339();
        let mut tx = pool.begin().await?;

        let existing_rows = sqlx::query("SELECT id FROM documents WHERE deleted_at IS NULL")
            .fetch_all(&mut *tx)
            .await?;
        let incoming_ids: std::collections::HashSet<i64> = items.iter().map(|i| i.id).collect();

        for row in existing_rows {
            let id: i64 = row.get("id");
            if !incoming_ids.contains(&id) {
                sqlx::query("UPDATE documents SET deleted_at = ? WHERE id = ?")
                    .bind(&now)
                    .bind(id)
                    .execute(&mut *tx)
                    .await?;
                sqlx::query("DELETE FROM fts_items WHERE item_id = ? AND item_type IN ('document', 'markdown')")
                    .bind(id)
                    .execute(&mut *tx)
                    .await?;
            }
        }

        for item in items {
            let uuid = Uuid::new_v4().to_string();
            let fav: i64 = if item.favorite { 1 } else { 0 };

            sqlx::query(
                r#"
                INSERT INTO documents (id, uuid, title, description, doc_type, collection, favorite, deleted_at, last_edited, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    title = excluded.title,
                    description = excluded.description,
                    doc_type = excluded.doc_type,
                    collection = excluded.collection,
                    favorite = excluded.favorite,
                    deleted_at = NULL,
                    last_edited = excluded.last_edited,
                    updated_at = excluded.updated_at
                "#,
            )
            .bind(item.id)
            .bind(uuid)
            .bind(&item.title)
            .bind(&item.description)
            .bind(&item.doc_type)
            .bind(&item.collection)
            .bind(fav)
            .bind(&item.last_edited)
            .bind(&now)
            .execute(&mut *tx)
            .await?;
        }

        tx.commit().await?;
        Ok(())
    }

    pub async fn upsert_document_record(
        pool: &SqlitePool,
        id: i64,
        title: &str,
        description: &str,
        doc_type: &str,
        collection: &str,
        favorite: bool,
        content_path: &str,
        checksum: &str,
        updated_at: &str,
    ) -> AppResult<()> {
        let uuid = Uuid::new_v4().to_string();
        let fav: i64 = if favorite { 1 } else { 0 };

        sqlx::query(
            r#"
            INSERT INTO documents (
                id, uuid, title, description, doc_type, collection, favorite,
                deleted_at, content_path, checksum, last_edited, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, 'Just now', ?)
            ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                description = excluded.description,
                doc_type = excluded.doc_type,
                collection = excluded.collection,
                favorite = excluded.favorite,
                deleted_at = NULL,
                content_path = excluded.content_path,
                checksum = excluded.checksum,
                last_edited = 'Just now',
                updated_at = excluded.updated_at
            "#,
        )
        .bind(id)
        .bind(uuid)
        .bind(title)
        .bind(description)
        .bind(doc_type)
        .bind(collection)
        .bind(fav)
        .bind(content_path)
        .bind(checksum)
        .bind(updated_at)
        .execute(pool)
        .await?;

        Ok(())
    }

    pub async fn get_file_meta(pool: &SqlitePool, id: i64) -> AppResult<Option<(String, String)>> {
        let row = sqlx::query(
            "SELECT content_path, checksum FROM documents WHERE id = ? AND deleted_at IS NULL",
        )
        .bind(id)
        .fetch_optional(pool)
        .await?;

        Ok(row.map(|r| (r.get("content_path"), r.get("checksum"))))
    }

    pub async fn soft_delete(pool: &SqlitePool, id: i64) -> AppResult<()> {
        let now = Utc::now().to_rfc3339();
        sqlx::query("UPDATE documents SET deleted_at = ? WHERE id = ?")
            .bind(&now)
            .bind(id)
            .execute(pool)
            .await?;
        sqlx::query("DELETE FROM fts_items WHERE item_id = ? AND item_type IN ('document', 'markdown')")
            .bind(id)
            .execute(pool)
            .await?;
        Ok(())
    }

    pub async fn list_collections(pool: &SqlitePool) -> AppResult<Vec<String>> {
        let rows = sqlx::query("SELECT name FROM collections ORDER BY id ASC")
            .fetch_all(pool)
            .await?;
        Ok(rows.into_iter().map(|r| r.get("name")).collect())
    }

    pub async fn save_collections(pool: &SqlitePool, collections: &[String]) -> AppResult<()> {
        let now = Utc::now().to_rfc3339();
        let mut tx = pool.begin().await?;
        sqlx::query("DELETE FROM collections").execute(&mut *tx).await?;
        for name in collections {
            sqlx::query("INSERT OR IGNORE INTO collections (name, created_at) VALUES (?, ?)")
                .bind(name)
                .bind(&now)
                .execute(&mut *tx)
                .await?;
        }
        tx.commit().await?;
        Ok(())
    }
}
