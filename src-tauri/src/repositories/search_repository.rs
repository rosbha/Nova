use sqlx::{Row, SqlitePool};

use crate::errors::AppResult;
use crate::models::whiteboard::{SearchResultItem, TrashItem, WorkspaceStats};

pub struct SearchRepository;

impl SearchRepository {
    pub async fn upsert_fts(
        pool: &SqlitePool,
        item_id: i64,
        item_type: &str,
        title: &str,
        collection: &str,
        body: &str,
    ) -> AppResult<()> {
        sqlx::query("DELETE FROM fts_items WHERE item_id = ? AND item_type = ?")
            .bind(item_id)
            .bind(item_type)
            .execute(pool)
            .await?;

        sqlx::query(
            "INSERT INTO fts_items (item_id, item_type, title, collection, body) VALUES (?, ?, ?, ?, ?)",
        )
        .bind(item_id)
        .bind(item_type)
        .bind(title)
        .bind(collection)
        .bind(body)
        .execute(pool)
        .await?;

        Ok(())
    }

    pub async fn search_fts(pool: &SqlitePool, query: &str) -> AppResult<Vec<SearchResultItem>> {
        let trimmed = query.trim();
        if trimmed.is_empty() {
            return Ok(Vec::new());
        }

        // Escape quotes for safe FTS5 prefix search
        let sanitized = trimmed.replace('"', "\"\"");
        let fts_query = format!("\"{}\"*", sanitized);

        let rows = sqlx::query(
            r#"
            SELECT
                item_id,
                item_type,
                title,
                collection,
                snippet(fts_items, 4, '[', ']', '…', 18) AS snippet
            FROM fts_items
            WHERE fts_items MATCH ?
            ORDER BY rank
            LIMIT 40
            "#,
        )
        .bind(fts_query)
        .fetch_all(pool)
        .await?;

        Ok(rows
            .into_iter()
            .map(|r| SearchResultItem {
                id: r.get("item_id"),
                item_type: r.get("item_type"),
                title: r.get("title"),
                collection: r.get("collection"),
                snippet: r.get("snippet"),
            })
            .collect())
    }

    pub async fn list_trash(pool: &SqlitePool) -> AppResult<Vec<TrashItem>> {
        let doc_rows = sqlx::query(
            "SELECT id, doc_type, title, deleted_at FROM documents WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC",
        )
        .fetch_all(pool)
        .await?;

        let wb_rows = sqlx::query(
            "SELECT id, title, deleted_at FROM whiteboards WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC",
        )
        .fetch_all(pool)
        .await?;

        let mut items = Vec::with_capacity(doc_rows.len() + wb_rows.len());
        for r in doc_rows {
            items.push(TrashItem {
                id: r.get("id"),
                item_type: r.get("doc_type"),
                title: r.get("title"),
                deleted_at: r.get("deleted_at"),
            });
        }
        for r in wb_rows {
            items.push(TrashItem {
                id: r.get("id"),
                item_type: "whiteboard".to_string(),
                title: r.get("title"),
                deleted_at: r.get("deleted_at"),
            });
        }
        Ok(items)
    }

    pub async fn restore_item(pool: &SqlitePool, id: i64, item_type: &str) -> AppResult<()> {
        if item_type == "whiteboard" {
            sqlx::query("UPDATE whiteboards SET deleted_at = NULL WHERE id = ?")
                .bind(id)
                .execute(pool)
                .await?;
        } else {
            sqlx::query("UPDATE documents SET deleted_at = NULL WHERE id = ?")
                .bind(id)
                .execute(pool)
                .await?;
        }
        Ok(())
    }

    pub async fn permanently_delete_item(pool: &SqlitePool, id: i64, item_type: &str) -> AppResult<()> {
        if item_type == "whiteboard" {
            sqlx::query("DELETE FROM whiteboards WHERE id = ?")
                .bind(id)
                .execute(pool)
                .await?;
        } else {
            sqlx::query("DELETE FROM documents WHERE id = ?")
                .bind(id)
                .execute(pool)
                .await?;
        }
        sqlx::query("DELETE FROM fts_items WHERE item_id = ? AND item_type = ?")
            .bind(id)
            .bind(item_type)
            .execute(pool)
            .await?;
        Ok(())
    }

    pub async fn workspace_stats(pool: &SqlitePool, vault_path: &str) -> AppResult<WorkspaceStats> {
        let doc_count: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM documents WHERE deleted_at IS NULL AND doc_type = 'document'",
        )
        .fetch_one(pool)
        .await?;
        let md_count: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM documents WHERE deleted_at IS NULL AND doc_type = 'markdown'",
        )
        .fetch_one(pool)
        .await?;
        let wb_count: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM whiteboards WHERE deleted_at IS NULL",
        )
        .fetch_one(pool)
        .await?;
        let col_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM collections")
            .fetch_one(pool)
            .await?;
        let trash_docs: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM documents WHERE deleted_at IS NOT NULL",
        )
        .fetch_one(pool)
        .await?;
        let trash_wbs: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM whiteboards WHERE deleted_at IS NOT NULL",
        )
        .fetch_one(pool)
        .await?;

        Ok(WorkspaceStats {
            vault_path: vault_path.to_string(),
            document_count: doc_count,
            markdown_count: md_count,
            whiteboard_count: wb_count,
            collection_count: col_count,
            trash_count: trash_docs + trash_wbs,
        })
    }
}
