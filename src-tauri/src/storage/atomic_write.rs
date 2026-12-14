use std::path::Path;

use sha2::{Digest, Sha256};
use tokio::io::AsyncWriteExt;

use crate::errors::{AppError, AppResult};

/// Computes lowercase hex SHA-256 digest of bytes.
pub fn sha256_hex(bytes: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(bytes);
    hex::encode(hasher.finalize())
}

/// Atomically writes bytes to `target_path` using a temporary sibling file and rename,
/// returning the SHA-256 hex digest of the written content.
pub async fn atomic_write_bytes(target_path: &Path, bytes: &[u8]) -> AppResult<String> {
    if let Some(parent) = target_path.parent() {
        tokio::fs::create_dir_all(parent).await?;
    }

    let checksum = sha256_hex(bytes);
    let tmp_name = format!(
        ".{}.tmp-{}",
        target_path
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("nova"),
        uuid::Uuid::new_v4()
    );
    let tmp_path = target_path.with_file_name(tmp_name);

    let mut file = tokio::fs::File::create(&tmp_path).await?;
    file.write_all(bytes).await?;
    file.sync_all().await?;
    drop(file);

    tokio::fs::rename(&tmp_path, target_path).await?;
    Ok(checksum)
}

/// Reads bytes from `target_path` and verifies against `expected_checksum` when non-empty.
pub async fn read_verified_bytes(
    target_path: &Path,
    expected_checksum: Option<&str>,
) -> AppResult<Vec<u8>> {
    let bytes = tokio::fs::read(target_path).await?;
    if let Some(expected) = expected_checksum.filter(|s| !s.is_empty()) {
        let actual = sha256_hex(&bytes);
        if actual != expected {
            return Err(AppError::IntegrityMismatch {
                path: target_path.display().to_string(),
                expected: expected.to_string(),
                actual,
            });
        }
    }
    Ok(bytes)
}
