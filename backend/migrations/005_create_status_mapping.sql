-- Migration 005: Création de la table status_mapping
-- Cette table stocke le mapping entre les statuts de l'app et ceux d'Odoo

CREATE TABLE IF NOT EXISTS status_mapping (
    id SERIAL PRIMARY KEY,
    odoo_instance_id INTEGER REFERENCES odoo_instances(id) ON DELETE CASCADE,
    entity_type VARCHAR(50) NOT NULL, -- 'task', 'timesheet', 'quotation', etc.
    app_status VARCHAR(50) NOT NULL, -- Statut dans l'application mobile
    odoo_status VARCHAR(50) NOT NULL, -- Statut correspondant dans Odoo
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_status_mapping_instance ON status_mapping(odoo_instance_id);
CREATE INDEX IF NOT EXISTS idx_status_mapping_entity ON status_mapping(entity_type);
CREATE INDEX IF NOT EXISTS idx_status_mapping_app_status ON status_mapping(app_status);
CREATE INDEX IF NOT EXISTS idx_status_mapping_odoo_status ON status_mapping(odoo_status);
CREATE INDEX IF NOT EXISTS idx_status_mapping_active ON status_mapping(is_active);

-- Index composite pour les requêtes fréquentes
CREATE INDEX IF NOT EXISTS idx_status_mapping_instance_entity 
ON status_mapping(odoo_instance_id, entity_type);

-- Contrainte d'unicité pour éviter les doublons
CREATE UNIQUE INDEX IF NOT EXISTS idx_status_mapping_unique 
ON status_mapping(odoo_instance_id, entity_type, app_status) 
WHERE is_active = true;

-- Commentaires pour la documentation
COMMENT ON TABLE status_mapping IS 'Mapping des statuts entre l''app mobile et Odoo';
COMMENT ON COLUMN status_mapping.odoo_instance_id IS 'Instance Odoo concernée';
COMMENT ON COLUMN status_mapping.entity_type IS 'Type d''entité (task, timesheet, etc.)';
COMMENT ON COLUMN status_mapping.app_status IS 'Statut dans l''application mobile';
COMMENT ON COLUMN status_mapping.odoo_status IS 'Statut correspondant dans Odoo';
COMMENT ON COLUMN status_mapping.is_active IS 'Indique si le mapping est actif';

-- Insertion des mappings par défaut pour les tâches
INSERT INTO status_mapping (odoo_instance_id, entity_type, app_status, odoo_status) 
SELECT 
    id, 
    'task', 
    'draft', 
    'draft'
FROM odoo_instances 
WHERE is_active = true
ON CONFLICT (odoo_instance_id, entity_type, app_status) DO NOTHING;

INSERT INTO status_mapping (odoo_instance_id, entity_type, app_status, odoo_status) 
SELECT 
    id, 
    'task', 
    'in_progress', 
    'in_progress'
FROM odoo_instances 
WHERE is_active = true
ON CONFLICT (odoo_instance_id, entity_type, app_status) DO NOTHING;

INSERT INTO status_mapping (odoo_instance_id, entity_type, app_status, odoo_status) 
SELECT 
    id, 
    'task', 
    'completed', 
    'done'
FROM odoo_instances 
WHERE is_active = true
ON CONFLICT (odoo_instance_id, entity_type, app_status) DO NOTHING;

INSERT INTO status_mapping (odoo_instance_id, entity_type, app_status, odoo_status) 
SELECT 
    id, 
    'task', 
    'cancelled', 
    'cancelled'
FROM odoo_instances 
WHERE is_active = true
ON CONFLICT (odoo_instance_id, entity_type, app_status) DO NOTHING;
