const { query } = require('../config/database-sqlite');
const logger = require('../utils/logger');

class OdooInstance {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.url = data.url;
    this.database = data.database;
    this.username = data.username;
    this.password = data.password;
    this.is_active = data.is_active;
    this.is_default = data.is_default;
    this.last_sync = data.last_sync;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // Créer une nouvelle instance Odoo
  static async create(instanceData) {
    try {
      const { name, url, database, username, password, is_default = false } = instanceData;
      
      const result = await query(
        `INSERT INTO odoo_instances (name, url, database, username, password, is_default, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, true)
         RETURNING *`,
        [name, url, database, username, password, is_default]
      );

      logger.info(`Instance Odoo créée: ${name}`);
      return new OdooInstance(result.rows[0]);
    } catch (error) {
      logger.error('Erreur lors de la création de l\'instance Odoo:', error);
      throw error;
    }
  }

  // Récupérer toutes les instances
  static async findAll() {
    try {
      const result = await query(
        'SELECT * FROM odoo_instances ORDER BY created_at DESC'
      );
      return result.rows.map(row => new OdooInstance(row));
    } catch (error) {
      logger.error('Erreur lors de la récupération des instances Odoo:', error);
      throw error;
    }
  }

  // Récupérer une instance par ID
  static async findById(id) {
    try {
      const result = await query(
        'SELECT * FROM odoo_instances WHERE id = $1',
        [id]
      );
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return new OdooInstance(result.rows[0]);
    } catch (error) {
      logger.error('Erreur lors de la récupération de l\'instance Odoo:', error);
      throw error;
    }
  }

  // Récupérer l'instance par défaut
  static async findDefault() {
    try {
      const result = await query(
        'SELECT * FROM odoo_instances WHERE is_default = true AND is_active = true LIMIT 1'
      );
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return new OdooInstance(result.rows[0]);
    } catch (error) {
      logger.error('Erreur lors de la récupération de l\'instance par défaut:', error);
      throw error;
    }
  }

  // Mettre à jour une instance
  async update(updateData) {
    try {
      const { name, url, database, username, password, is_active, is_default } = updateData;
      
      const result = await query(
        `UPDATE odoo_instances 
         SET name = COALESCE($1, name),
             url = COALESCE($2, url),
             database = COALESCE($3, database),
             username = COALESCE($4, username),
             password = COALESCE($5, password),
             is_active = COALESCE($6, is_active),
             is_default = COALESCE($7, is_default),
             updated_at = NOW()
         WHERE id = $8
         RETURNING *`,
        [name, url, database, username, password, is_active, is_default, this.id]
      );

      if (result.rows.length === 0) {
        throw new Error('Instance non trouvée');
      }

      // Mettre à jour l'objet actuel
      Object.assign(this, result.rows[0]);
      
      logger.info(`Instance Odoo mise à jour: ${this.name}`);
      return this;
    } catch (error) {
      logger.error('Erreur lors de la mise à jour de l\'instance Odoo:', error);
      throw error;
    }
  }

  // Supprimer une instance
  async delete() {
    try {
      await query(
        'DELETE FROM odoo_instances WHERE id = $1',
        [this.id]
      );
      
      logger.info(`Instance Odoo supprimée: ${this.name}`);
      return true;
    } catch (error) {
      logger.error('Erreur lors de la suppression de l\'instance Odoo:', error);
      throw error;
    }
  }

  // Tester la connexion à Odoo
  async testConnection() {
    try {
      const OdooClient = require('../services/OdooClient');
      const client = new OdooClient({
        url: this.url,
        database: this.database,
        username: this.username,
        password: this.password
      });

      const isConnected = await client.authenticate();
      
      if (isConnected) {
        // Mettre à jour la dernière synchronisation
        await query(
          'UPDATE odoo_instances SET last_sync = NOW() WHERE id = $1',
          [this.id]
        );
        this.last_sync = new Date();
      }

      return isConnected;
    } catch (error) {
      logger.error('Erreur lors du test de connexion Odoo:', error);
      return false;
    }
  }

  // Obtenir les données publiques (sans mot de passe)
  toPublicJSON() {
    return {
      id: this.id,
      name: this.name,
      url: this.url,
      database: this.database,
      username: this.username,
      is_active: this.is_active,
      is_default: this.is_default,
      last_sync: this.last_sync,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }
}

module.exports = OdooInstance;
