-- Migration 002: Création de la table technicians
-- Cette table stocke les informations des techniciens (utilisateurs de l'app mobile)

CREATE TABLE IF NOT EXISTS technicians (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    employee_id INTEGER, -- ID de l'employé dans Odoo
    odoo_instance_id INTEGER REFERENCES odoo_instances(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_technicians_email ON technicians(email);
CREATE INDEX IF NOT EXISTS idx_technicians_active ON technicians(is_active);
CREATE INDEX IF NOT EXISTS idx_technicians_employee_id ON technicians(employee_id);
CREATE INDEX IF NOT EXISTS idx_technicians_odoo_instance ON technicians(odoo_instance_id);
CREATE INDEX IF NOT EXISTS idx_technicians_name ON technicians(first_name, last_name);

-- Index composite pour la recherche par employee_id et instance
CREATE INDEX IF NOT EXISTS idx_technicians_employee_instance 
ON technicians(employee_id, odoo_instance_id);

-- Contrainte pour s'assurer qu'un employé n'est mappé qu'une fois par instance
CREATE UNIQUE INDEX IF NOT EXISTS idx_technicians_unique_employee_instance 
ON technicians(employee_id, odoo_instance_id) 
WHERE employee_id IS NOT NULL AND odoo_instance_id IS NOT NULL;

-- Commentaires pour la documentation
COMMENT ON TABLE technicians IS 'Techniciens utilisateurs de l''application mobile';
COMMENT ON COLUMN technicians.first_name IS 'Prénom du technicien';
COMMENT ON COLUMN technicians.last_name IS 'Nom du technicien';
COMMENT ON COLUMN technicians.email IS 'Email de connexion (unique)';
COMMENT ON COLUMN technicians.phone IS 'Numéro de téléphone';
COMMENT ON COLUMN technicians.password_hash IS 'Mot de passe chiffré avec bcrypt';
COMMENT ON COLUMN technicians.employee_id IS 'ID de l''employé correspondant dans Odoo';
COMMENT ON COLUMN technicians.odoo_instance_id IS 'Instance Odoo de référence';
COMMENT ON COLUMN technicians.is_active IS 'Indique si le compte est actif';
COMMENT ON COLUMN technicians.last_login IS 'Dernière connexion';
