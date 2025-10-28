const express = require('express');
const router = express.Router();
const Technician = require('../models/Technician');
const { authenticateToken } = require('../middleware/auth');
const logger = require('../utils/logger');

// Validation des données d'entrée
const validateTechnicianData = (req, res, next) => {
  const { first_name, last_name, email, phone, password, employee_id, odoo_instance_id } = req.body;

  if (!first_name || !last_name || !email) {
    return res.status(400).json({
      success: false,
      message: 'Prénom, nom et email sont requis'
    });
  }

  // Validation de l'email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Format d\'email invalide'
    });
  }

  // Validation du mot de passe (si fourni)
  if (password && password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Le mot de passe doit contenir au moins 6 caractères'
    });
  }

  next();
};

// GET /api/technicians - Récupérer tous les techniciens
router.get('/', async (req, res) => {
  try {
    const technicians = await Technician.findAll();
    
    res.json({
      success: true,
      data: technicians.map(tech => tech.toPublicJSON()),
      count: technicians.length
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des techniciens:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des techniciens'
    });
  }
});

// GET /api/technicians/:id - Récupérer un technicien par ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const technician = await Technician.findById(id);
    
    if (!technician) {
      return res.status(404).json({
        success: false,
        message: 'Technicien non trouvé'
      });
    }

    res.json({
      success: true,
      data: technician.toPublicJSON()
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération du technicien:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du technicien'
    });
  }
});

// POST /api/technicians - Créer un nouveau technicien
router.post('/', validateTechnicianData, async (req, res) => {
  try {
    const technicianData = req.body;
    
    // Le mot de passe est requis pour la création
    if (!technicianData.password) {
      return res.status(400).json({
        success: false,
        message: 'Mot de passe requis pour la création'
      });
    }

    const technician = await Technician.create(technicianData);
    
    res.status(201).json({
      success: true,
      message: 'Technicien créé avec succès',
      data: technician.toPublicJSON()
    });
  } catch (error) {
    if (error.message.includes('existe déjà')) {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }

    logger.error('Erreur lors de la création du technicien:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du technicien'
    });
  }
});

// PUT /api/technicians/:id - Mettre à jour un technicien
router.put('/:id', validateTechnicianData, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const technician = await Technician.findById(id);
    
    if (!technician) {
      return res.status(404).json({
        success: false,
        message: 'Technicien non trouvé'
      });
    }

    // Supprimer le mot de passe des données de mise à jour
    // (utiliser une route séparée pour changer le mot de passe)
    delete updateData.password;

    const updatedTechnician = await technician.update(updateData);
    
    res.json({
      success: true,
      message: 'Technicien mis à jour avec succès',
      data: updatedTechnician.toPublicJSON()
    });
  } catch (error) {
    if (error.message.includes('existe déjà')) {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }

    logger.error('Erreur lors de la mise à jour du technicien:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du technicien'
    });
  }
});

// DELETE /api/technicians/:id - Supprimer un technicien
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const technician = await Technician.findById(id);
    
    if (!technician) {
      return res.status(404).json({
        success: false,
        message: 'Technicien non trouvé'
      });
    }

    await technician.delete();
    
    res.json({
      success: true,
      message: 'Technicien supprimé avec succès'
    });
  } catch (error) {
    logger.error('Erreur lors de la suppression du technicien:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du technicien'
    });
  }
});

// PUT /api/technicians/:id/status - Activer/désactiver un technicien
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;
    
    if (typeof is_active !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'is_active doit être un booléen'
      });
    }

    const technician = await Technician.findById(id);
    
    if (!technician) {
      return res.status(404).json({
        success: false,
        message: 'Technicien non trouvé'
      });
    }

    await technician.update({ is_active });
    
    res.json({
      success: true,
      message: `Technicien ${is_active ? 'activé' : 'désactivé'} avec succès`,
      data: technician.toPublicJSON()
    });
  } catch (error) {
    logger.error('Erreur lors du changement de statut du technicien:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du changement de statut du technicien'
    });
  }
});

// GET /api/technicians/search/employee/:employee_id/:odoo_instance_id
// Rechercher un technicien par employee_id
router.get('/search/employee/:employee_id/:odoo_instance_id', async (req, res) => {
  try {
    const { employee_id, odoo_instance_id } = req.params;
    
    const technician = await Technician.findByEmployeeId(employee_id, odoo_instance_id);
    
    if (!technician) {
      return res.status(404).json({
        success: false,
        message: 'Technicien non trouvé pour cet employé'
      });
    }

    res.json({
      success: true,
      data: technician.toPublicJSON()
    });
  } catch (error) {
    logger.error('Erreur lors de la recherche du technicien par employee_id:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la recherche du technicien'
    });
  }
});

module.exports = router;
