use serde::{Deserialize, Serialize};
use serde_json::Value;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DocumentItem {
    pub id: i64,
    pub title: String,
    pub description: String,
    #[serde(rename = "lastEdited")]
    pub last_edited: String,
    #[serde(rename = "type")]
    pub doc_type: String,
    pub collection: String,
    pub favorite: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RichTextDocument {
    pub version: i64,
    pub id: i64,
    #[serde(rename = "type")]
    pub doc_type: String,
    pub title: String,
    pub collection: String,
    pub favorite: bool,
    pub content: Value,
    #[serde(rename = "updatedAt")]
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MarkdownDocument {
    pub version: i64,
    pub id: i64,
    #[serde(rename = "type")]
    pub doc_type: String,
    pub title: String,
    pub collection: String,
    pub favorite: bool,
    pub content: String,
    #[serde(rename = "updatedAt")]
    pub updated_at: String,
}
