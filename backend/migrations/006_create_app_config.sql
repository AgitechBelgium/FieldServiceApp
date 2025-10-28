-- Migration 006: Création de la table app_config
-- Cette table stocke la configuration de l'application

CREATE TABLE IF NOT EXISTS app_config (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT,
    description TEXT,
    category VARCHAR(50) DEFAULT 'general',
    is_encrypted BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_app_config_key ON app_config(key);
CREATE INDEX IF NOT EXISTS idx_app_config_category ON app_config(category);

-- Commentaires pour la documentation
COMMENT ON TABLE app_config IS 'Configuration de l''application';
COMMENT ON COLUMN app_config.key IS 'Clé de configuration (unique)';
COMMENT ON COLUMN app_config.value IS 'Valeur de configuration';
COMMENT ON COLUMN app_config.description IS 'Description de la configuration';
COMMENT ON COLUMN app_config.category IS 'Catégorie de configuration';
COMMENT ON COLUMN app_config.is_encrypted IS 'Indique si la valeur est chiffrée';

-- Insertion des configurations par défaut
INSERT INTO app_config (key, value, description, category) VALUES
('app_name', 'Field Service App', 'Nom de l''application', 'general'),
('app_version', '1.0.0', 'Version de l''application', 'general'),
('max_photo_size', '5242880', 'Taille maximale des photos en octets (5MB)', 'mobile'),
('max_photo_count', '10', 'Nombre maximum de photos par intervention', 'mobile'),
('offline_sync_interval', '300', 'Intervalle de synchronisation offline en secondes', 'mobile'),
('gps_accuracy_threshold', '10', 'Précision GPS minimale en mètres', 'mobile'),
('auto_logout_minutes', '480', 'Déconnexion automatique après X minutes d''inactivité', 'security'),
('password_min_length', '6', 'Longueur minimale des mots de passe', 'security'),
('jwt_expires_hours', '24', 'Durée d''expiration des tokens JWT en heures', 'security'),
('sync_batch_size', '50', 'Taille des lots de synchronisation', 'sync'),
('sync_retry_attempts', '3', 'Nombre de tentatives de synchronisation en cas d''échec', 'sync'),
('sync_timeout_seconds', '30', 'Timeout des synchronisations en secondes', 'sync')
ON CONFLICT (key) DO NOTHING;
