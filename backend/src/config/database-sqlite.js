const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const logger = require('../utils/logger');

// Chemin vers la base de données SQLite
const dbPath = path.join(__dirname, '../../database.sqlite');

// Créer la connexion à la base de données
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    logger.error('Erreur de connexion à la base de données SQLite:', err);
  } else {
    logger.info('Connexion à la base de données SQLite établie');
  }
});

// Fonction pour exécuter une requête
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      db.all(sql, params, (err, rows) => {
        if (err) {
          logger.error('Erreur lors de l\'exécution de la requête SELECT:', err);
          reject(err);
        } else {
          resolve({ rows, rowCount: rows.length });
        }
      });
    } else {
      db.run(sql, params, function(err) {
        if (err) {
          logger.error('Erreur lors de l\'exécution de la requête:', err);
          reject(err);
        } else {
          resolve({ 
            rows: [{ id: this.lastID }], 
            rowCount: this.changes 
          });
        }
      });
    }
  });
};

// Fonction pour tester la connexion
const testConnection = async () => {
  try {
    const result = await query('SELECT 1 as test');
    logger.info('Test de connexion SQLite réussi');
    return true;
  } catch (error) {
    logger.error('Erreur de test de connexion SQLite:', error);
    return false;
  }
};

// Fonction pour obtenir un client (pour compatibilité)
const getClient = () => {
  return db;
};

// Fermer la connexion
const close = () => {
  return new Promise((resolve) => {
    db.close((err) => {
      if (err) {
        logger.error('Erreur lors de la fermeture de la base de données:', err);
      } else {
        logger.info('Connexion à la base de données fermée');
      }
      resolve();
    });
  });
};

module.exports = {
  db,
  query,
  getClient,
  testConnection,
  close
};
