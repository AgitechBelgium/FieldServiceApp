const { query } = require('../src/config/database-sqlite');
const logger = require('../src/utils/logger');

// Fonction pour exécuter une migration SQLite
const runMigration = async (sql) => {
  try {
    await query(sql);
    logger.info('Migration SQLite exécutée avec succès');
  } catch (error) {
    logger.error('Erreur lors de l\'exécution de la migration SQLite:', error);
    throw error;
  }
};

// Fonction principale
const runMigrations = async () => {
  try {
    console.log('🚀 Début des migrations SQLite...');

    // Créer la table des migrations
    await runMigration(`
      CREATE TABLE IF NOT EXISTS migrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT UNIQUE NOT NULL,
        executed_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Créer la table odoo_instances
    await runMigration(`
      CREATE TABLE IF NOT EXISTS odoo_instances (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        url TEXT NOT NULL,
        database TEXT NOT NULL,
        username TEXT NOT NULL,
        password TEXT NOT NULL,
        is_active BOOLEAN DEFAULT 1,
        is_default BOOLEAN DEFAULT 0,
        last_sync DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Créer la table technicians
    await runMigration(`
      CREATE TABLE IF NOT EXISTS technicians (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        password_hash TEXT NOT NULL,
        employee_id INTEGER,
        odoo_instance_id INTEGER,
        is_active BOOLEAN DEFAULT 1,
        last_login DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (odoo_instance_id) REFERENCES odoo_instances(id)
      );
    `);

    // Créer la table sync_logs
    await runMigration(`
      CREATE TABLE IF NOT EXISTS sync_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        odoo_instance_id INTEGER,
        sync_type TEXT NOT NULL,
        status TEXT NOT NULL,
        started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME,
        records_processed INTEGER DEFAULT 0,
        records_success INTEGER DEFAULT 0,
        records_error INTEGER DEFAULT 0,
        error_message TEXT,
        details TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (odoo_instance_id) REFERENCES odoo_instances(id)
      );
    `);

    // Créer la table activity_logs
    await runMigration(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        technician_id INTEGER,
        action TEXT NOT NULL,
        entity_type TEXT,
        entity_id INTEGER,
        description TEXT,
        ip_address TEXT,
        user_agent TEXT,
        metadata TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (technician_id) REFERENCES technicians(id)
      );
    `);

    // Créer la table status_mapping
    await runMigration(`
      CREATE TABLE IF NOT EXISTS status_mapping (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        odoo_instance_id INTEGER,
        entity_type TEXT NOT NULL,
        app_status TEXT NOT NULL,
        odoo_status TEXT NOT NULL,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (odoo_instance_id) REFERENCES odoo_instances(id)
      );
    `);

    // Créer la table app_config
    await runMigration(`
      CREATE TABLE IF NOT EXISTS app_config (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT,
        description TEXT,
        category TEXT DEFAULT 'general',
        is_encrypted BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Créer la table signatures
    await runMigration(`
      CREATE TABLE IF NOT EXISTS signatures (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER NOT NULL,
        signature_base64 TEXT NOT NULL,
        signed_by TEXT NOT NULL,
        signed_on DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Créer la table photos
    await runMigration(`
      CREATE TABLE IF NOT EXISTS photos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER NOT NULL,
        photo_base64 TEXT NOT NULL,
        description TEXT,
        file_name TEXT,
        file_size INTEGER,
        mime_type TEXT DEFAULT 'image/jpeg',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Insérer des données de test
    await runMigration(`
      INSERT OR IGNORE INTO odoo_instances (name, url, database, username, password, is_default, is_active)
      VALUES ('Instance Odoo Test', 'https://demo.odoo.com', 'demo', 'admin', 'admin', 1, 1);
    `);

    // Insérer des techniciens de test
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('password123', 12);

    await runMigration(`
      INSERT OR IGNORE INTO technicians (first_name, last_name, email, phone, password_hash, employee_id, odoo_instance_id, is_active)
      VALUES 
        ('Jean', 'Dupont', 'jean.dupont@example.com', '+33123456789', '${hashedPassword}', 1, 1, 1),
        ('Marie', 'Martin', 'marie.martin@example.com', '+33987654321', '${hashedPassword}', 2, 1, 1),
        ('Pierre', 'Durand', 'pierre.durand@example.com', '+33555666777', '${hashedPassword}', 3, 1, 1);
    `);

    // Insérer des configurations par défaut
    await runMigration(`
      INSERT OR IGNORE INTO app_config (key, value, description, category) VALUES
        ('app_name', 'Field Service App', 'Nom de l''application', 'general'),
        ('app_version', '1.0.0', 'Version de l''application', 'general'),
        ('max_photo_size', '5242880', 'Taille maximale des photos en octets (5MB)', 'mobile'),
        ('jwt_expires_hours', '24', 'Durée d''expiration des tokens JWT en heures', 'security');
    `);

    console.log('🎉 Toutes les migrations SQLite ont été exécutées avec succès !');
    console.log('\n📋 Données créées:');
    console.log('- 1 instance Odoo de test');
    console.log('- 3 techniciens de test');
    console.log('- Configuration par défaut');
    
    console.log('\n🔑 Identifiants de test:');
    console.log('- jean.dupont@example.com / password123');
    console.log('- marie.martin@example.com / password123');
    console.log('- pierre.durand@example.com / password123');

  } catch (error) {
    console.error('💥 Erreur lors de l\'exécution des migrations SQLite:', error);
    process.exit(1);
  }
};

// Exécuter les migrations si ce script est appelé directement
if (require.main === module) {
  runMigrations();
}

module.exports = { runMigrations };
