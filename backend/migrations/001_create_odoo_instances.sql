-- Migration 001: Création de la table odoo_instances
-- Cette table stocke les configurations des instances Odoo

CREATE TABLE IF NOT EXISTS odoo_instances (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    url VARCHAR(500) NOT NULL,
    database VARCHAR(255) NOT NULL,
    username VARCHAR(255) NOT NULL,
    password VARCHAR(500) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    is_default BOOLEAN DEFAULT false,
    last_sync TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_odoo_instances_active ON odoo_instances(is_active);
CREATE INDEX IF NOT EXISTS idx_odoo_instances_default ON odoo_instances(is_default);
CREATE INDEX IF NOT EXISTS idx_odoo_instances_name ON odoo_instances(name);

-- Contrainte pour s'assurer qu'il n'y a qu'une seule instance par défaut
CREATE UNIQUE INDEX IF NOT EXISTS idx_odoo_instances_unique_default 
ON odoo_instances(is_default) WHERE is_default = true;

-- Commentaires pour la documentation
COMMENT ON TABLE odoo_instances IS 'Configuration des instances Odoo connectées';
COMMENT ON COLUMN odoo_instances.name IS 'Nom de l''instance Odoo';
COMMENT ON COLUMN odoo_instances.url IS 'URL de l''instance Odoo';
COMMENT ON COLUMN odoo_instances.database IS 'Nom de la base de données Odoo';
COMMENT ON COLUMN odoo_instances.username IS 'Nom d''utilisateur pour la connexion';
COMMENT ON COLUMN odoo_instances.password IS 'Mot de passe pour la connexion (chiffré)';
COMMENT ON COLUMN odoo_instances.is_active IS 'Indique si l''instance est active';
COMMENT ON COLUMN odoo_instances.is_default IS 'Indique si c''est l''instance par défaut';
COMMENT ON COLUMN odoo_instances.last_sync IS 'Dernière synchronisation réussie';
