const { Pool } = require('pg');
const logger = require('../utils/logger');

// Configuration de la base de données
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'field_service_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: 20, // Nombre maximum de connexions dans le pool
  idleTimeoutMillis: 30000, // Fermer les connexions inactives après 30s
  connectionTimeoutMillis: 2000, // Timeout de connexion de 2s
};

// Création du pool de connexions
const pool = new Pool(dbConfig);

// Gestion des événements du pool
pool.on('connect', () => {
  logger.info('Nouvelle connexion à la base de données établie');
});

pool.on('error', (err) => {
  logger.error('Erreur inattendue sur le client inactif du pool', err);
  process.exit(-1);
});

// Fonction pour tester la connexion
const testConnection = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    logger.info('Connexion à la base de données réussie:', result.rows[0].now);
    return true;
  } catch (err) {
    logger.error('Erreur de connexion à la base de données:', err.message);
    return false;
  }
};

// Fonction pour exécuter une requête
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    logger.debug('Requête exécutée', { text, duration, rows: res.rowCount });
    return res;
  } catch (err) {
    logger.error('Erreur lors de l\'exécution de la requête', { text, error: err.message });
    throw err;
  }
};

// Fonction pour obtenir un client du pool
const getClient = async () => {
  return await pool.connect();
};

module.exports = {
  pool,
  query,
  getClient,
  testConnection
};
