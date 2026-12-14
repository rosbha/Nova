use sqlx::SqlitePool;
use tracing::info;

use crate::errors::AppResult;

pub async fn run_migrations(pool: &SqlitePool) -> AppResult<()> {
    sqlx::migrate!("./migrations").run(pool).await?;
    info!("SQLite migrations applied successfully");
    Ok(())
}
