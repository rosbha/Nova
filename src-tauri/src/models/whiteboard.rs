use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WhiteboardItem {
    pub id: i64,
    pub title: String,
    pub nodes: i64,
    pub connectors: i64,
    #[serde(rename = "lastEdited")]
    pub last_edited: String,
    pub collection: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WhiteboardScene {
    pub version: i64,
    pub id: i64,
    pub title: String,
    pub nodes: Vec<Value>,
    pub edges: Vec<Value>,
    #[serde(default)]
    pub strokes: Vec<Value>,
    pub viewport: Value,
    #[serde(rename = "updatedAt")]
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SearchResultItem {
    pub id: i64,
    #[serde(rename = "itemType")]
    pub item_type: String,
    pub title: String,
    pub collection: String,
    pub snippet: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TrashItem {
    pub id: i64,
    #[serde(rename = "itemType")]
    pub item_type: String,
    pub title: String,
    #[serde(rename = "deletedAt")]
    pub deleted_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WorkspaceStats {
    #[serde(rename = "vaultPath")]
    pub vault_path: String,
    #[serde(rename = "documentCount")]
    pub document_count: i64,
    #[serde(rename = "markdownCount")]
    pub markdown_count: i64,
    #[serde(rename = "whiteboardCount")]
    pub whiteboard_count: i64,
    #[serde(rename = "collectionCount")]
    pub collection_count: i64,
    #[serde(rename = "trashCount")]
    pub trash_count: i64,
}
