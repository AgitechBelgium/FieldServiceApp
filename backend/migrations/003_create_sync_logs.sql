-- Migration 003: Création de la table sync_logs
-- Cette table stocke les logs de synchronisation avec Odoo

CREATE TABLE IF NOT EXISTS sync_logs (
    id SERIAL PRIMARY KEY,
    odoo_instance_id INTEGER REFERENCES odoo_instances(id) ON DELETE CASCADE,
    sync_type VARCHAR(50) NOT NULL, -- 'employees', 'tasks', 'timesheets', etc.
    status VARCHAR(20) NOT NULL, -- 'success', 'error', 'partial'
    started_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP,
    records_processed INTEGER DEFAULT 0,
    records_success INTEGER DEFAULT 0,
    records_error INTEGER DEFAULT 0,
    error_message TEXT,
    details JSONB, -- Détails supplémentaires de la synchronisation
    created_at TIMESTAMP DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_sync_logs_instance ON sync_logs(odoo_instance_id);
CREATE INDEX IF NOT EXISTS idx_sync_logs_type ON sync_logs(sync_type);
CREATE INDEX IF NOT EXISTS idx_sync_logs_status ON sync_logs(status);
CREATE INDEX IF NOT EXISTS idx_sync_logs_started_at ON sync_logs(started_at);
CREATE INDEX IF NOT EXISTS idx_sync_logs_completed_at ON sync_logs(completed_at);

-- Index composite pour les requêtes fréquentes
CREATE INDEX IF NOT EXISTS idx_sync_logs_instance_type 
ON sync_logs(odoo_instance_id, sync_type);

-- Commentaires pour la documentation
COMMENT ON TABLE sync_logs IS 'Logs des synchronisations avec les instances Odoo';
COMMENT ON COLUMN sync_logs.odoo_instance_id IS 'Instance Odoo concernée';
COMMENT ON COLUMN sync_logs.sync_type IS 'Type de synchronisation (employees, tasks, etc.)';
COMMENT ON COLUMN sync_logs.status IS 'Statut de la synchronisation';
COMMENT ON COLUMN sync_logs.started_at IS 'Début de la synchronisation';
COMMENT ON COLUMN sync_logs.completed_at IS 'Fin de la synchronisation';
COMMENT ON COLUMN sync_logs.records_processed IS 'Nombre total d''enregistrements traités';
COMMENT ON COLUMN sync_logs.records_success IS 'Nombre d''enregistrements synchronisés avec succès';
COMMENT ON COLUMN sync_logs.records_error IS 'Nombre d''enregistrements en erreur';
COMMENT ON COLUMN sync_logs.error_message IS 'Message d''erreur principal';
COMMENT ON COLUMN sync_logs.details IS 'Détails supplémentaires au format JSON';
