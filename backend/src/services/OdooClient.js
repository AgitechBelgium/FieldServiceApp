const axios = require('axios');
const logger = require('../utils/logger');

class OdooClient {
  constructor(config) {
    this.url = config.url;
    this.database = config.database;
    this.username = config.username;
    this.password = config.password;
    this.uid = null;
    this.sessionId = null;
  }

  // Authentification avec Odoo
  async authenticate() {
    try {
      const response = await axios.post(`${this.url}/web/session/authenticate`, {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          db: this.database,
          login: this.username,
          password: this.password
        },
        id: Math.floor(Math.random() * 1000000000)
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.data.result && response.data.result.uid) {
        this.uid = response.data.result.uid;
        this.sessionId = response.headers['set-cookie'];
        logger.info(`Authentification Odoo réussie pour ${this.username}`);
        return true;
      } else {
        logger.error('Échec de l\'authentification Odoo:', response.data.error);
        return false;
      }
    } catch (error) {
      logger.error('Erreur lors de l\'authentification Odoo:', error.message);
      return false;
    }
  }

  // Exécuter une méthode RPC
  async callRPC(model, method, args = [], kwargs = {}) {
    try {
      if (!this.uid) {
        const authenticated = await this.authenticate();
        if (!authenticated) {
          throw new Error('Authentification Odoo requise');
        }
      }

      const response = await axios.post(`${this.url}/web/dataset/call_kw`, {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: model,
          method: method,
          args: args,
          kwargs: kwargs
        },
        id: Math.floor(Math.random() * 1000000000)
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Cookie': this.sessionId
        }
      });

      if (response.data.error) {
        logger.error('Erreur RPC Odoo:', response.data.error);
        throw new Error(response.data.error.message || 'Erreur RPC Odoo');
      }

      return response.data.result;
    } catch (error) {
      logger.error('Erreur lors de l\'appel RPC Odoo:', error.message);
      throw error;
    }
  }

  // Récupérer les employés
  async getEmployees(filters = []) {
    try {
      const employees = await this.callRPC('hr.employee', 'search_read', [
        filters,
        ['id', 'name', 'work_email', 'mobile_phone', 'user_id', 'department_id', 'job_id']
      ]);
      
      logger.info(`${employees.length} employés récupérés depuis Odoo`);
      return employees;
    } catch (error) {
      logger.error('Erreur lors de la récupération des employés:', error.message);
      throw error;
    }
  }

  // Récupérer les tâches/interventions
  async getTasks(technicianId, date = null) {
    try {
      let filters = [
        ['user_id', '=', technicianId],
        ['state', 'in', ['draft', 'confirmed', 'in_progress']]
      ];

      if (date) {
        filters.push(['date_planned', '>=', date]);
        filters.push(['date_planned', '<', new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)]);
      }

      const tasks = await this.callRPC('project.task', 'search_read', [
        filters,
        [
          'id', 'name', 'description', 'date_planned', 'date_deadline',
          'partner_id', 'user_id', 'project_id', 'stage_id', 'priority',
          'planned_hours', 'effective_hours', 'state', 'create_date'
        ]
      ]);

      logger.info(`${tasks.length} tâches récupérées pour le technicien ${technicianId}`);
      return tasks;
    } catch (error) {
      logger.error('Erreur lors de la récupération des tâches:', error.message);
      throw error;
    }
  }

  // Mettre à jour le statut d'une tâche
  async updateTaskStatus(taskId, status) {
    try {
      const result = await this.callRPC('project.task', 'write', [
        [taskId],
        { state: status }
      ]);

      logger.info(`Statut de la tâche ${taskId} mis à jour: ${status}`);
      return result;
    } catch (error) {
      logger.error('Erreur lors de la mise à jour du statut de la tâche:', error.message);
      throw error;
    }
  }

  // Enregistrer des heures travaillées
  async createTimesheet(employeeId, taskId, hours, description = '') {
    try {
      const timesheetData = {
        employee_id: employeeId,
        task_id: taskId,
        unit_amount: hours,
        name: description,
        date: new Date().toISOString().split('T')[0]
      };

      const result = await this.callRPC('account.analytic.line', 'create', [timesheetData]);

      logger.info(`Timesheet créé pour l'employé ${employeeId}: ${hours}h`);
      return result;
    } catch (error) {
      logger.error('Erreur lors de la création du timesheet:', error.message);
      throw error;
    }
  }

  // Créer un devis
  async createQuotation(partnerId, orderLines) {
    try {
      const quotationData = {
        partner_id: partnerId,
        order_line: orderLines,
        state: 'draft'
      };

      const result = await this.callRPC('sale.order', 'create', [quotationData]);

      logger.info(`Devis créé pour le partenaire ${partnerId}`);
      return result;
    } catch (error) {
      logger.error('Erreur lors de la création du devis:', error.message);
      throw error;
    }
  }

  // Récupérer les informations d'un partenaire
  async getPartner(partnerId) {
    try {
      const partners = await this.callRPC('res.partner', 'search_read', [
        [['id', '=', partnerId]],
        ['id', 'name', 'email', 'phone', 'mobile', 'street', 'city', 'zip', 'country_id']
      ]);

      if (partners.length > 0) {
        return partners[0];
      }
      return null;
    } catch (error) {
      logger.error('Erreur lors de la récupération du partenaire:', error.message);
      throw error;
    }
  }

  // Tester la connexion
  async testConnection() {
    try {
      const result = await this.callRPC('res.users', 'search', [[['id', '>', 0]]], { limit: 1 });
      return Array.isArray(result) && result.length > 0;
    } catch (error) {
      logger.error('Test de connexion Odoo échoué:', error.message);
      return false;
    }
  }

  // Obtenir les informations de l'utilisateur connecté
  async getCurrentUser() {
    try {
      const users = await this.callRPC('res.users', 'search_read', [
        [['id', '=', this.uid]],
        ['id', 'name', 'login', 'email', 'partner_id']
      ]);

      if (users.length > 0) {
        return users[0];
      }
      return null;
    } catch (error) {
      logger.error('Erreur lors de la récupération de l\'utilisateur actuel:', error.message);
      throw error;
    }
  }
}

module.exports = OdooClient;
