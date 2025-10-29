const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Configuration de la base de données
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'field_service_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
};

const pool = new Pool(dbConfig);

// Fonction pour exécuter une migration
const runMigration = async (filename) => {
  const client = await pool.connect();
  try {
    console.log(`Exécution de la migration: ${filename}`);
    
    const migrationPath = path.join(__dirname, filename);
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    await client.query('BEGIN');
    await client.query(migrationSQL);
    await client.query('COMMIT');
    
    console.log(`✅ Migration ${filename} exécutée avec succès`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(`❌ Erreur lors de l'exécution de ${filename}:`, error.message);
    throw error;
  } finally {
    client.release();
  }
};

// Fonction pour vérifier si une migration a déjà été exécutée
const isMigrationExecuted = async (filename) => {
  const client = await pool.connect();
  try {
    const result = await client.query(
      'SELECT 1 FROM migrations WHERE filename = $1',
      [filename]
    );
    return result.rows.length > 0;
  } catch (error) {
    // Si la table migrations n'existe pas, on considère qu'aucune migration n'a été exécutée
    return false;
  } finally {
    client.release();
  }
};

// Fonction pour marquer une migration comme exécutée
const markMigrationAsExecuted = async (filename) => {
  const client = await pool.connect();
  try {
    await client.query(
      'INSERT INTO migrations (filename, executed_at) VALUES ($1, NOW())',
      [filename]
    );
  } finally {
    client.release();
  }
};

// Fonction principale
const runMigrations = async () => {
  try {
    console.log('🚀 Début des migrations...');
    
    // Créer la table des migrations si elle n'existe pas
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS migrations (
          id SERIAL PRIMARY KEY,
          filename VARCHAR(255) UNIQUE NOT NULL,
          executed_at TIMESTAMP DEFAULT NOW()
        );
      `);
      console.log('✅ Table des migrations créée/vérifiée');
    } finally {
      client.release();
    }

    // Liste des migrations dans l'ordre d'exécution
    const migrations = [
      '001_create_odoo_instances.sql',
      '002_create_technicians.sql',
      '003_create_sync_logs.sql',
      '004_create_activity_logs.sql',
      '005_create_status_mapping.sql',
      '006_create_app_config.sql',
      '007_create_signatures.sql',
      '008_create_photos.sql'
    ];

    for (const migration of migrations) {
      const migrationPath = path.join(__dirname, migration);
      
      // Vérifier si le fichier de migration existe
      if (!fs.existsSync(migrationPath)) {
        console.log(`⚠️  Fichier de migration ${migration} non trouvé, ignoré`);
        continue;
      }

      // Vérifier si la migration a déjà été exécutée
      const alreadyExecuted = await isMigrationExecuted(migration);
      if (alreadyExecuted) {
        console.log(`⏭️  Migration ${migration} déjà exécutée, ignorée`);
        continue;
      }

      // Exécuter la migration
      await runMigration(migration);
      await markMigrationAsExecuted(migration);
    }

    console.log('🎉 Toutes les migrations ont été exécutées avec succès !');
  } catch (error) {
    console.error('💥 Erreur lors de l\'exécution des migrations:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
};

// Exécuter les migrations si ce script est appelé directement
if (require.main === module) {
  runMigrations();
}

module.exports = { runMigrations };
