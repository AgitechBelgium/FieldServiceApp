-- Migration 004: Création de la table activity_logs
-- Cette table stocke les logs d'activité des techniciens et du système

CREATE TABLE IF NOT EXISTS activity_logs (
    id SERIAL PRIMARY KEY,
    technician_id INTEGER REFERENCES technicians(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL, -- 'login', 'logout', 'task_update', 'photo_taken', etc.
    entity_type VARCHAR(50), -- 'task', 'timesheet', 'quotation', etc.
    entity_id INTEGER, -- ID de l'entité concernée
    description TEXT,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB, -- Données supplémentaires
    created_at TIMESTAMP DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_activity_logs_technician ON activity_logs(technician_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action ON activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_activity_logs_ip ON activity_logs(ip_address);

-- Index composite pour les requêtes fréquentes
CREATE INDEX IF NOT EXISTS idx_activity_logs_technician_action 
ON activity_logs(technician_id, action);

CREATE INDEX IF NOT EXISTS idx_activity_logs_technician_created 
ON activity_logs(technician_id, created_at);

-- Commentaires pour la documentation
COMMENT ON TABLE activity_logs IS 'Logs d''activité des techniciens et du système';
COMMENT ON COLUMN activity_logs.technician_id IS 'Technicien concerné (NULL pour les actions système)';
COMMENT ON COLUMN activity_logs.action IS 'Type d''action effectuée';
COMMENT ON COLUMN activity_logs.entity_type IS 'Type d''entité concernée';
COMMENT ON COLUMN activity_logs.entity_id IS 'ID de l''entité concernée';
COMMENT ON COLUMN activity_logs.description IS 'Description de l''action';
COMMENT ON COLUMN activity_logs.ip_address IS 'Adresse IP de la requête';
COMMENT ON COLUMN activity_logs.user_agent IS 'User agent du client';
COMMENT ON COLUMN activity_logs.metadata IS 'Données supplémentaires au format JSON';
