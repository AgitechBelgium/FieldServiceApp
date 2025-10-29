-- Migration 008: Création de la table photos (PostgreSQL)

CREATE TABLE IF NOT EXISTS photos (
    id SERIAL PRIMARY KEY,
    task_id INTEGER NOT NULL,
    photo_base64 TEXT NOT NULL,
    description TEXT,
    file_name VARCHAR(255),
    file_size INTEGER,
    mime_type VARCHAR(100) DEFAULT 'image/jpeg',
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_photos_task ON photos(task_id);

COMMENT ON TABLE photos IS 'Photos prises par les techniciens pour les tâches';
COMMENT ON COLUMN photos.photo_base64 IS 'Image encodée base64';

