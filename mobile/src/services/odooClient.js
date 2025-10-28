import axios from 'axios';
import authService from './authService';
import { API_BASE_URL } from '../utils/config';

class OdooClient {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Récupérer les tâches du technicien
  async getTasks(date = null) {
    try {
      const technician = authService.getCurrentTechnician();
      if (!technician) {
        throw new Error('Technicien non connecté');
      }

      const params = {
        technician_id: technician.employee_id,
        odoo_instance_id: technician.odoo_instance_id
      };

      if (date) {
        params.date = date;
      }

      const response = await axios.get(`${this.baseURL}/api/odoo/tasks`, { params });
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la récupération des tâches');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des tâches:', error);
      throw error;
    }
  }

  // Mettre à jour le statut d'une tâche
  async updateTaskStatus(taskId, status) {
    try {
      const response = await axios.put(`${this.baseURL}/api/odoo/tasks/${taskId}/status`, {
        status
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la mise à jour du statut');
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error);
      throw error;
    }
  }

  // Récupérer les détails d'une tâche
  async getTaskDetails(taskId) {
    try {
      const response = await axios.get(`${this.baseURL}/api/odoo/tasks/${taskId}`);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la récupération des détails');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des détails:', error);
      throw error;
    }
  }

  // Récupérer les informations d'un partenaire/client
  async getPartner(partnerId) {
    try {
      const response = await axios.get(`${this.baseURL}/api/odoo/partners/${partnerId}`);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la récupération du partenaire');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du partenaire:', error);
      throw error;
    }
  }

  // Enregistrer des heures travaillées
  async createTimesheet(taskId, hours, description = '') {
    try {
      const technician = authService.getCurrentTechnician();
      if (!technician) {
        throw new Error('Technicien non connecté');
      }

      const response = await axios.post(`${this.baseURL}/api/odoo/timesheets`, {
        employee_id: technician.employee_id,
        task_id: taskId,
        hours,
        description
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la création du timesheet');
      }
    } catch (error) {
      console.error('Erreur lors de la création du timesheet:', error);
      throw error;
    }
  }

  // Créer un devis
  async createQuotation(partnerId, orderLines) {
    try {
      const response = await axios.post(`${this.baseURL}/api/odoo/quotations`, {
        partner_id: partnerId,
        order_line: orderLines
      });

      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la création du devis');
      }
    } catch (error) {
      console.error('Erreur lors de la création du devis:', error);
      throw error;
    }
  }

  // Récupérer les produits/services
  async getProducts(searchTerm = '') {
    try {
      const params = {};
      if (searchTerm) {
        params.search = searchTerm;
      }

      const response = await axios.get(`${this.baseURL}/api/odoo/products`, { params });
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la récupération des produits');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des produits:', error);
      throw error;
    }
  }

  // Récupérer les statuts disponibles
  async getTaskStatuses() {
    try {
      const response = await axios.get(`${this.baseURL}/api/odoo/task-statuses`);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la récupération des statuts');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des statuts:', error);
      throw error;
    }
  }

  // Synchroniser les données (pour le mode offline)
  async syncData() {
    try {
      const response = await axios.post(`${this.baseURL}/api/odoo/sync`);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la synchronisation');
      }
    } catch (error) {
      console.error('Erreur lors de la synchronisation:', error);
      throw error;
    }
  }

  // Récupérer les logs de synchronisation
  async getSyncLogs() {
    try {
      const response = await axios.get(`${this.baseURL}/api/odoo/sync-logs`);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors de la récupération des logs');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des logs:', error);
      throw error;
    }
  }

  // Tester la connexion à Odoo
  async testConnection() {
    try {
      const response = await axios.get(`${this.baseURL}/api/odoo/test-connection`);
      
      if (response.data.success) {
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Erreur lors du test de connexion');
      }
    } catch (error) {
      console.error('Erreur lors du test de connexion:', error);
      throw error;
    }
  }
}

// Instance singleton
const odooClient = new OdooClient();

export default odooClient;
