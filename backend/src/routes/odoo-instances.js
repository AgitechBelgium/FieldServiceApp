const express = require('express');
const router = express.Router();
const OdooInstance = require('../models/OdooInstance');
const logger = require('../utils/logger');

// Validation des données d'entrée
const validateOdooInstanceData = (req, res, next) => {
  const { name, url, database, username, password } = req.body;

  if (!name || !url || !database || !username || !password) {
    return res.status(400).json({
      success: false,
      message: 'Tous les champs sont requis (name, url, database, username, password)'
    });
  }

  // Validation de l'URL
  try {
    new URL(url);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Format d\'URL invalide'
    });
  }

  next();
};

// GET /api/odoo-instances - Récupérer toutes les instances Odoo
router.get('/', async (req, res) => {
  try {
    const instances = await OdooInstance.findAll();
    
    res.json({
      success: true,
      data: instances.map(instance => instance.toPublicJSON()),
      count: instances.length
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des instances Odoo:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des instances Odoo'
    });
  }
});

// GET /api/odoo-instances/:id - Récupérer une instance par ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const instance = await OdooInstance.findById(id);
    
    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance Odoo non trouvée'
      });
    }

    res.json({
      success: true,
      data: instance.toPublicJSON()
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération de l\'instance Odoo:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'instance Odoo'
    });
  }
});

// GET /api/odoo-instances/default - Récupérer l'instance par défaut
router.get('/default', async (req, res) => {
  try {
    const instance = await OdooInstance.findDefault();
    
    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Aucune instance Odoo par défaut trouvée'
      });
    }

    res.json({
      success: true,
      data: instance.toPublicJSON()
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération de l\'instance par défaut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'instance par défaut'
    });
  }
});

// POST /api/odoo-instances - Créer une nouvelle instance Odoo
router.post('/', validateOdooInstanceData, async (req, res) => {
  try {
    const instanceData = req.body;
    const instance = await OdooInstance.create(instanceData);
    
    res.status(201).json({
      success: true,
      message: 'Instance Odoo créée avec succès',
      data: instance.toPublicJSON()
    });
  } catch (error) {
    logger.error('Erreur lors de la création de l\'instance Odoo:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de l\'instance Odoo'
    });
  }
});

// PUT /api/odoo-instances/:id - Mettre à jour une instance Odoo
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Validation de l'URL si fournie
    if (updateData.url) {
      try {
        new URL(updateData.url);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: 'Format d\'URL invalide'
        });
      }
    }

    const instance = await OdooInstance.findById(id);
    
    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance Odoo non trouvée'
      });
    }

    const updatedInstance = await instance.update(updateData);
    
    res.json({
      success: true,
      message: 'Instance Odoo mise à jour avec succès',
      data: updatedInstance.toPublicJSON()
    });
  } catch (error) {
    logger.error('Erreur lors de la mise à jour de l\'instance Odoo:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de l\'instance Odoo'
    });
  }
});

// DELETE /api/odoo-instances/:id - Supprimer une instance Odoo
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const instance = await OdooInstance.findById(id);
    
    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance Odoo non trouvée'
      });
    }

    await instance.delete();
    
    res.json({
      success: true,
      message: 'Instance Odoo supprimée avec succès'
    });
  } catch (error) {
    logger.error('Erreur lors de la suppression de l\'instance Odoo:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'instance Odoo'
    });
  }
});

// POST /api/odoo-instances/:id/test - Tester la connexion à une instance Odoo
router.post('/:id/test', async (req, res) => {
  try {
    const { id } = req.params;
    
    const instance = await OdooInstance.findById(id);
    
    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance Odoo non trouvée'
      });
    }

    const isConnected = await instance.testConnection();
    
    res.json({
      success: true,
      message: isConnected ? 'Connexion réussie' : 'Échec de la connexion',
      data: {
        is_connected: isConnected,
        last_sync: instance.last_sync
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

// PUT /api/odoo-instances/:id/set-default - Définir une instance comme par défaut
router.put('/:id/set-default', async (req, res) => {
  try {
    const { id } = req.params;
    
    const instance = await OdooInstance.findById(id);
    
    if (!instance) {
      return res.status(404).json({
        success: false,
        message: 'Instance Odoo non trouvée'
      });
    }

    // D'abord, désactiver toutes les autres instances par défaut
    const { query } = require('../config/database');
    await query('UPDATE odoo_instances SET is_default = false');
    
    // Puis définir cette instance comme par défaut
    await instance.update({ is_default: true });
    
    res.json({
      success: true,
      message: 'Instance définie comme par défaut avec succès',
      data: instance.toPublicJSON()
    });
  } catch (error) {
    logger.error('Erreur lors de la définition de l\'instance par défaut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la définition de l\'instance par défaut'
    });
  }
});

module.exports = router;
