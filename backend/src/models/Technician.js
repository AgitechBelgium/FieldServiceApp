const { query } = require('../config/database-sqlite');
const bcrypt = require('bcryptjs');
const logger = require('../utils/logger');

class Technician {
  constructor(data) {
    this.id = data.id;
    this.first_name = data.first_name;
    this.last_name = data.last_name;
    this.email = data.email;
    this.phone = data.phone;
    this.password_hash = data.password_hash;
    this.employee_id = data.employee_id; // ID de l'employé dans Odoo
    this.odoo_instance_id = data.odoo_instance_id;
    this.is_active = data.is_active;
    this.last_login = data.last_login;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  // Créer un nouveau technicien
  static async create(technicianData) {
    try {
      const { 
        first_name, 
        last_name, 
        email, 
        phone, 
        password, 
        employee_id, 
        odoo_instance_id 
      } = technicianData;

      // Vérifier si l'email existe déjà
      const existingTechnician = await this.findByEmail(email);
      if (existingTechnician) {
        throw new Error('Un technicien avec cet email existe déjà');
      }

      // Hasher le mot de passe
      const saltRounds = 12;
      const password_hash = await bcrypt.hash(password, saltRounds);

      const result = await query(
        `INSERT INTO technicians (first_name, last_name, email, phone, password_hash, employee_id, odoo_instance_id, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, true)
         RETURNING *`,
        [first_name, last_name, email, phone, password_hash, employee_id, odoo_instance_id]
      );

      logger.info(`Technicien créé: ${first_name} ${last_name}`);
      return new Technician(result.rows[0]);
    } catch (error) {
      logger.error('Erreur lors de la création du technicien:', error);
      throw error;
    }
  }

  // Récupérer tous les techniciens
  static async findAll() {
    try {
      const result = await query(
        `SELECT t.*, oi.name as odoo_instance_name 
         FROM technicians t 
         LEFT JOIN odoo_instances oi ON t.odoo_instance_id = oi.id 
         ORDER BY t.created_at DESC`
      );
      return result.rows.map(row => new Technician(row));
    } catch (error) {
      logger.error('Erreur lors de la récupération des techniciens:', error);
      throw error;
    }
  }

  // Récupérer un technicien par ID
  static async findById(id) {
    try {
      const result = await query(
        `SELECT t.*, oi.name as odoo_instance_name 
         FROM technicians t 
         LEFT JOIN odoo_instances oi ON t.odoo_instance_id = oi.id 
         WHERE t.id = $1`,
        [id]
      );
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return new Technician(result.rows[0]);
    } catch (error) {
      logger.error('Erreur lors de la récupération du technicien:', error);
      throw error;
    }
  }

  // Récupérer un technicien par email
  static async findByEmail(email) {
    try {
      const result = await query(
        `SELECT t.*, oi.name as odoo_instance_name 
         FROM technicians t 
         LEFT JOIN odoo_instances oi ON t.odoo_instance_id = oi.id 
         WHERE t.email = $1`,
        [email]
      );
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return new Technician(result.rows[0]);
    } catch (error) {
      logger.error('Erreur lors de la récupération du technicien par email:', error);
      throw error;
    }
  }

  // Récupérer un technicien par employee_id
  static async findByEmployeeId(employee_id, odoo_instance_id) {
    try {
      const result = await query(
        `SELECT t.*, oi.name as odoo_instance_name 
         FROM technicians t 
         LEFT JOIN odoo_instances oi ON t.odoo_instance_id = oi.id 
         WHERE t.employee_id = $1 AND t.odoo_instance_id = $2`,
        [employee_id, odoo_instance_id]
      );
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return new Technician(result.rows[0]);
    } catch (error) {
      logger.error('Erreur lors de la récupération du technicien par employee_id:', error);
      throw error;
    }
  }

  // Vérifier le mot de passe
  async verifyPassword(password) {
    try {
      return await bcrypt.compare(password, this.password_hash);
    } catch (error) {
      logger.error('Erreur lors de la vérification du mot de passe:', error);
      return false;
    }
  }

  // Mettre à jour le mot de passe
  async updatePassword(newPassword) {
    try {
      const saltRounds = 12;
      const password_hash = await bcrypt.hash(newPassword, saltRounds);
      
      await query(
        'UPDATE technicians SET password_hash = $1, updated_at = NOW() WHERE id = $2',
        [password_hash, this.id]
      );
      
      this.password_hash = password_hash;
      logger.info(`Mot de passe mis à jour pour le technicien: ${this.email}`);
      return true;
    } catch (error) {
      logger.error('Erreur lors de la mise à jour du mot de passe:', error);
      throw error;
    }
  }

  // Mettre à jour un technicien
  async update(updateData) {
    try {
      const { 
        first_name, 
        last_name, 
        email, 
        phone, 
        employee_id, 
        odoo_instance_id, 
        is_active 
      } = updateData;

      // Vérifier si l'email existe déjà (sauf pour le technicien actuel)
      if (email && email !== this.email) {
        const existingTechnician = await Technician.findByEmail(email);
        if (existingTechnician && existingTechnician.id !== this.id) {
          throw new Error('Un technicien avec cet email existe déjà');
        }
      }

      const result = await query(
        `UPDATE technicians 
         SET first_name = COALESCE($1, first_name),
             last_name = COALESCE($2, last_name),
             email = COALESCE($3, email),
             phone = COALESCE($4, phone),
             employee_id = COALESCE($5, employee_id),
             odoo_instance_id = COALESCE($6, odoo_instance_id),
             is_active = COALESCE($7, is_active),
             updated_at = NOW()
         WHERE id = $8
         RETURNING *`,
        [first_name, last_name, email, phone, employee_id, odoo_instance_id, is_active, this.id]
      );

      if (result.rows.length === 0) {
        throw new Error('Technicien non trouvé');
      }

      // Mettre à jour l'objet actuel
      Object.assign(this, result.rows[0]);
      
      logger.info(`Technicien mis à jour: ${this.first_name} ${this.last_name}`);
      return this;
    } catch (error) {
      logger.error('Erreur lors de la mise à jour du technicien:', error);
      throw error;
    }
  }

  // Supprimer un technicien
  async delete() {
    try {
      await query(
        'DELETE FROM technicians WHERE id = $1',
        [this.id]
      );
      
      logger.info(`Technicien supprimé: ${this.first_name} ${this.last_name}`);
      return true;
    } catch (error) {
      logger.error('Erreur lors de la suppression du technicien:', error);
      throw error;
    }
  }

  // Mettre à jour la dernière connexion
  async updateLastLogin() {
    try {
      await query(
        'UPDATE technicians SET last_login = NOW() WHERE id = $1',
        [this.id]
      );
      
      this.last_login = new Date();
      logger.info(`Dernière connexion mise à jour pour: ${this.email}`);
    } catch (error) {
      logger.error('Erreur lors de la mise à jour de la dernière connexion:', error);
    }
  }

  // Obtenir les données publiques (sans mot de passe)
  toPublicJSON() {
    return {
      id: this.id,
      first_name: this.first_name,
      last_name: this.last_name,
      email: this.email,
      phone: this.phone,
      employee_id: this.employee_id,
      odoo_instance_id: this.odoo_instance_id,
      odoo_instance_name: this.odoo_instance_name,
      is_active: this.is_active,
      last_login: this.last_login,
      created_at: this.created_at,
      updated_at: this.updated_at
    };
  }

  // Obtenir le nom complet
  getFullName() {
    return `${this.first_name} ${this.last_name}`.trim();
  }
}

module.exports = Technician;
