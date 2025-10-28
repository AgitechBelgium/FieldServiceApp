const express = require('express');
const router = express.Router();
const OdooInstance = require('../models/OdooInstance');
const { authenticateToken } = require('../middleware/auth');
const logger = require('../utils/logger');

// Middleware pour obtenir l'instance Odoo par défaut
const getDefaultOdooInstance = async (req, res, next) => {
  try {
    const instance = await OdooInstance.findDefault();
    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Aucune instance Odoo par défaut trouvée'
      });
    }
    req.odooInstance = instance;
    next();
  } catch (error) {
    logger.error('Erreur lors de la récupération de l\'instance Odoo:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'instance Odoo'
    });
  }
};

// GET /api/odoo/tasks - Récupérer les tâches du technicien
router.get('/tasks', authenticateToken, getDefaultOdooInstance, async (req, res) => {
  try {
    const { technician_id, odoo_instance_id, date } = req.query;
    const technician = req.technician;

    if (!technician.employee_id) {
      return res.status(400).json({
        success: false,
        message: 'Technicien non mappé avec un employé Odoo'
      });
    }

    const OdooClient = require('../services/OdooClient');
    const odooClient = new OdooClient({
      url: req.odooInstance.url,
      database: req.odooInstance.database,
      username: req.odooInstance.username,
      password: req.odooInstance.password
    });

    const tasks = await odooClient.getTasks(technician.employee_id, date);
    
    res.json({
      success: true,
      data: tasks,
      count: tasks.length
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des tâches:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des tâches'
    });
  }
});

// GET /api/odoo/tasks/:id - Récupérer les détails d'une tâche
router.get('/tasks/:id', authenticateToken, getDefaultOdooInstance, async (req, res) => {
  try {
    const { id } = req.params;
    const OdooClient = require('../services/OdooClient');
    const odooClient = new OdooClient({
      url: req.odooInstance.url,
      database: req.odooInstance.database,
      username: req.odooInstance.username,
      password: req.odooInstance.password
    });

    // Récupérer les détails de la tâche
    const tasks = await odooClient.callRPC('project.task', 'search_read', [
      [['id', '=', parseInt(id)]],
      [
        'id', 'name', 'description', 'date_planned', 'date_deadline',
        'partner_id', 'user_id', 'project_id', 'stage_id', 'priority',
        'planned_hours', 'effective_hours', 'state', 'create_date'
      ]
    ]);

    if (tasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tâche non trouvée'
      });
    }

    res.json({
      success: true,
      data: tasks[0]
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des détails de la tâche:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des détails de la tâche'
    });
  }
});

// PUT /api/odoo/tasks/:id/status - Mettre à jour le statut d'une tâche
router.put('/tasks/:id/status', authenticateToken, getDefaultOdooInstance, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Statut requis'
      });
    }

    const OdooClient = require('../services/OdooClient');
    const odooClient = new OdooClient({
      url: req.odooInstance.url,
      database: req.odooInstance.database,
      username: req.odooInstance.username,
      password: req.odooInstance.password
    });

    const result = await odooClient.updateTaskStatus(parseInt(id), status);
    
    res.json({
      success: true,
      message: 'Statut mis à jour avec succès',
      data: result
    });
  } catch (error) {
    logger.error('Erreur lors de la mise à jour du statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut'
    });
  }
});

// GET /api/odoo/partners/:id - Récupérer les informations d'un partenaire
router.get('/partners/:id', authenticateToken, getDefaultOdooInstance, async (req, res) => {
  try {
    const { id } = req.params;
    const OdooClient = require('../services/OdooClient');
    const odooClient = new OdooClient({
      url: req.odooInstance.url,
      database: req.odooInstance.database,
      username: req.odooInstance.username,
      password: req.odooInstance.password
    });

    const partner = await odooClient.getPartner(parseInt(id));
    
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: 'Partenaire non trouvé'
      });
    }

    res.json({
      success: true,
      data: partner
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération du partenaire:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du partenaire'
    });
  }
});

// POST /api/odoo/timesheets - Créer un timesheet
router.post('/timesheets', authenticateToken, getDefaultOdooInstance, async (req, res) => {
  try {
    const { employee_id, task_id, hours, description } = req.body;
    const technician = req.technician;

    if (!employee_id || !task_id || !hours) {
      return res.status(400).json({
        success: false,
        message: 'employee_id, task_id et hours sont requis'
      });
    }

    const OdooClient = require('../services/OdooClient');
    const odooClient = new OdooClient({
      url: req.odooInstance.url,
      database: req.odooInstance.database,
      username: req.odooInstance.username,
      password: req.odooInstance.password
    });

    const result = await odooClient.createTimesheet(employee_id, task_id, hours, description);
    
    res.json({
      success: true,
      message: 'Timesheet créé avec succès',
      data: result
    });
  } catch (error) {
    logger.error('Erreur lors de la création du timesheet:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du timesheet'
    });
  }
});

// POST /api/odoo/quotations - Créer un devis
router.post('/quotations', authenticateToken, getDefaultOdooInstance, async (req, res) => {
  try {
    const { partner_id, order_line } = req.body;

    if (!partner_id || !order_line) {
      return res.status(400).json({
        success: false,
        message: 'partner_id et order_line sont requis'
      });
    }

    const OdooClient = require('../services/OdooClient');
    const odooClient = new OdooClient({
      url: req.odooInstance.url,
      database: req.odooInstance.database,
      username: req.odooInstance.username,
      password: req.odooInstance.password
    });

    const result = await odooClient.createQuotation(partner_id, order_line);
    
    res.json({
      success: true,
      message: 'Devis créé avec succès',
      data: result
    });
  } catch (error) {
    logger.error('Erreur lors de la création du devis:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du devis'
    });
  }
});

// GET /api/odoo/products - Récupérer les produits
router.get('/products', authenticateToken, getDefaultOdooInstance, async (req, res) => {
  try {
    const { search } = req.query;
    const OdooClient = require('../services/OdooClient');
    const odooClient = new OdooClient({
      url: req.odooInstance.url,
      database: req.odooInstance.database,
      username: req.odooInstance.username,
      password: req.odooInstance.password
    });

    let filters = [];
    if (search) {
      filters.push(['name', 'ilike', `%${search}%`]);
    }

    const products = await odooClient.callRPC('product.product', 'search_read', [
      filters,
      ['id', 'name', 'list_price', 'description', 'categ_id']
    ]);
    
    res.json({
      success: true,
      data: products,
      count: products.length
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des produits:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des produits'
    });
  }
});

// GET /api/odoo/task-statuses - Récupérer les statuts de tâches
router.get('/task-statuses', authenticateToken, getDefaultOdooInstance, async (req, res) => {
  try {
    const OdooClient = require('../services/OdooClient');
    const odooClient = new OdooClient({
      url: req.odooInstance.url,
      database: req.odooInstance.database,
      username: req.odooInstance.username,
      password: req.odooInstance.password
    });

    const stages = await odooClient.callRPC('project.task.type', 'search_read', [
      [],
      ['id', 'name', 'sequence']
    ]);
    
    res.json({
      success: true,
      data: stages
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des statuts:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statuts'
    });
  }
});

// POST /api/odoo/sync - Synchroniser les données
router.post('/sync', authenticateToken, getDefaultOdooInstance, async (req, res) => {
  try {
    // TODO: Implémenter la synchronisation des données
    res.json({
      success: true,
      message: 'Synchronisation en cours de développement',
      data: { status: 'pending' }
    });
  } catch (error) {
    logger.error('Erreur lors de la synchronisation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la synchronisation'
    });
  }
});

// GET /api/odoo/sync-logs - Récupérer les logs de synchronisation
router.get('/sync-logs', authenticateToken, async (req, res) => {
  try {
    const { query } = require('../config/database-sqlite');
    const result = await query(`
      SELECT sl.*, oi.name as odoo_instance_name
      FROM sync_logs sl
      LEFT JOIN odoo_instances oi ON sl.odoo_instance_id = oi.id
      ORDER BY sl.created_at DESC
      LIMIT 50
    `);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des logs:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des logs'
    });
  }
});

// GET /api/odoo/test-connection - Tester la connexion Odoo
router.get('/test-connection', authenticateToken, getDefaultOdooInstance, async (req, res) => {
  try {
    const isConnected = await req.odooInstance.testConnection();
    
    res.json({
      success: true,
      data: {
        is_connected: isConnected,
        instance_name: req.odooInstance.name,
        last_sync: req.odooInstance.last_sync
      }
    });
  } catch (error) {
    logger.error('Erreur lors du test de connexion:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du test de connexion'
    });
  }
});

module.exports = router;
