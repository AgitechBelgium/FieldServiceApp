-- Migration 007: Création de la table signatures (PostgreSQL)

CREATE TABLE IF NOT EXISTS signatures (
    id SERIAL PRIMARY KEY,
    task_id INTEGER NOT NULL,
    signature_base64 TEXT NOT NULL,
    signed_by VARCHAR(255) NOT NULL,
    signed_on TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_signatures_task ON signatures(task_id);

COMMENT ON TABLE signatures IS 'Signatures clients liées aux tâches';
COMMENT ON COLUMN signatures.signature_base64 IS 'Image de signature encodée base64';

