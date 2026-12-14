-- Add optional collection association to whiteboards

ALTER TABLE whiteboards ADD COLUMN collection TEXT NULL;
CREATE INDEX IF NOT EXISTS idx_whiteboards_collection ON whiteboards(collection);
