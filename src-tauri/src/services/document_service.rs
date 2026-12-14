use serde_json::Value;
use tracing::info;

use crate::errors::{AppError, AppResult};
use crate::models::document::{DocumentItem, MarkdownDocument, RichTextDocument};
use crate::repositories::document_repository::DocumentRepository;
use crate::repositories::search_repository::SearchRepository;
use crate::state::AppState;
use crate::storage::atomic_write::{atomic_write_bytes, read_verified_bytes};

pub struct DocumentService;

fn extract_tiptap_text(node: &Value, out: &mut Vec<String>) {
    if let Some(text) = node.get("text").and_then(|v| v.as_str()) {
        if !text.trim().is_empty() {
            out.push(text.trim().to_string());
        }
    }
    if let Some(children) = node.get("content").and_then(|v| v.as_array()) {
        for child in children {
            extract_tiptap_text(child, out);
        }
    }
}

fn summarize(text: &str, max_len: usize) -> String {
    let cleaned = text.split_whitespace().collect::<Vec<_>>().join(" ");
    if cleaned.is_empty() {
        return "A new space for your ideas...".to_string();
    }
    if cleaned.chars().count() <= max_len {
        return cleaned;
    }
    let truncated: String = cleaned.chars().take(max_len - 1).collect();
    format!("{}…", truncated.trim_end())
}

impl DocumentService {
    pub async fn list_documents(state: &AppState) -> AppResult<Vec<DocumentItem>> {
        DocumentRepository::list_active(&state.pool).await
    }

    pub async fn save_documents_index(state: &AppState, items: &[DocumentItem]) -> AppResult<()> {
        DocumentRepository::sync_index(&state.pool, items).await
    }

    pub async fn list_collections(state: &AppState) -> AppResult<Vec<String>> {
        DocumentRepository::list_collections(&state.pool).await
    }

    pub async fn save_collections(state: &AppState, collections: &[String]) -> AppResult<()> {
        DocumentRepository::save_collections(&state.pool, collections).await
    }

    pub async fn load_rich_text(state: &AppState, id: i64) -> AppResult<RichTextDocument> {
        let meta = DocumentRepository::get_file_meta(&state.pool, id).await?;
        let (rel_path, checksum) = meta.ok_or_else(|| {
            AppError::NotFound(format!("Rich-text document {} not found", id))
        })?;

        let path = if rel_path.is_empty() {
            state.documents_dir().join(format!("{}.json", id))
        } else {
            state.vault_dir.join(rel_path)
        };

        let bytes = read_verified_bytes(&path, Some(&checksum)).await?;
        let doc: RichTextDocument = serde_json::from_slice(&bytes)?;
        Ok(doc)
    }

    pub async fn save_rich_text(state: &AppState, doc: RichTextDocument) -> AppResult<()> {
        let rel_path = format!("documents/{}.json", doc.id);
        let full_path = state.vault_dir.join(&rel_path);
        let bytes = serde_json::to_vec_pretty(&doc)?;
        let checksum = atomic_write_bytes(&full_path, &bytes).await?;

        let mut parts = Vec::new();
        extract_tiptap_text(&doc.content, &mut parts);
        let plain = parts.join(" ");
        let description = summarize(&plain, 140);

        DocumentRepository::upsert_document_record(
            &state.pool,
            doc.id,
            &doc.title,
            &description,
            "document",
            &doc.collection,
            doc.favorite,
            &rel_path,
            &checksum,
            &doc.updated_at,
        )
        .await?;

        SearchRepository::upsert_fts(
            &state.pool,
            doc.id,
            "document",
            &doc.title,
            &doc.collection,
            &plain,
        )
        .await?;

        info!(id = doc.id, title = %doc.title, "Saved rich-text document");
        Ok(())
    }

    pub async fn load_markdown(state: &AppState, id: i64) -> AppResult<MarkdownDocument> {
        let meta = DocumentRepository::get_file_meta(&state.pool, id).await?;
        let (rel_path, checksum) = meta.ok_or_else(|| {
            AppError::NotFound(format!("Markdown document {} not found", id))
        })?;

        let path = if rel_path.is_empty() {
            state.markdown_dir().join(format!("{}.json", id))
        } else {
            state.vault_dir.join(rel_path)
        };

        let bytes = read_verified_bytes(&path, Some(&checksum)).await?;
        let doc: MarkdownDocument = serde_json::from_slice(&bytes)?;
        Ok(doc)
    }

    pub async fn save_markdown(state: &AppState, doc: MarkdownDocument) -> AppResult<()> {
        let rel_path = format!("markdown/{}.json", doc.id);
        let full_path = state.vault_dir.join(&rel_path);
        let bytes = serde_json::to_vec_pretty(&doc)?;
        let checksum = atomic_write_bytes(&full_path, &bytes).await?;

        // Also mirror raw .md file on disk for local-first interoperability
        let raw_md_path = state.markdown_dir().join(format!("{}.md", doc.id));
        let _ = atomic_write_bytes(&raw_md_path, doc.content.as_bytes()).await?;

        let description = summarize(&doc.content, 140);

        DocumentRepository::upsert_document_record(
            &state.pool,
            doc.id,
            &doc.title,
            &description,
            "markdown",
            &doc.collection,
            doc.favorite,
            &rel_path,
            &checksum,
            &doc.updated_at,
        )
        .await?;

        SearchRepository::upsert_fts(
            &state.pool,
            doc.id,
            "markdown",
            &doc.title,
            &doc.collection,
            &doc.content,
        )
        .await?;

        info!(id = doc.id, title = %doc.title, "Saved markdown document");
        Ok(())
    }

    pub async fn delete_document(state: &AppState, id: i64) -> AppResult<()> {
        DocumentRepository::soft_delete(&state.pool, id).await?;
        info!(id = id, "Moved document to trash");
        Ok(())
    }
}
