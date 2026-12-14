-- Nova Core Schema: Collections, Documents, Whiteboards

CREATE TABLE IF NOT EXISTS collections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    doc_type TEXT NOT NULL CHECK (doc_type IN ('document', 'markdown')),
    collection TEXT NOT NULL,
    favorite INTEGER NOT NULL DEFAULT 0,
    deleted_at TEXT NULL,
    content_path TEXT NOT NULL DEFAULT '',
    checksum TEXT NOT NULL DEFAULT '',
    last_edited TEXT NOT NULL DEFAULT 'Just now',
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS whiteboards (
    id INTEGER PRIMARY KEY,
    uuid TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    node_count INTEGER NOT NULL DEFAULT 0,
    connector_count INTEGER NOT NULL DEFAULT 0,
    deleted_at TEXT NULL,
    scene_path TEXT NOT NULL DEFAULT '',
    checksum TEXT NOT NULL DEFAULT '',
    last_edited TEXT NOT NULL DEFAULT 'Just now',
    updated_at TEXT NOT NULL
);
