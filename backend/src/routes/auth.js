const express = require('express');
const router = express.Router();
const Technician = require('../models/Technician');
const { generateTechnicianToken } = require('../middleware/auth');
const logger = require('../utils/logger');

// Validation des données d'entrée
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email et mot de passe requis'
    });
  }

  // Validation basique de l'email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Format d\'email invalide'
    });
  }

  next();
};

// Route de connexion
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Rechercher le technicien par email
    const technician = await Technician.findByEmail(email);
    
    if (!technician) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants invalides'
      });
    }

    // Vérifier si le compte est actif
    if (!technician.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Compte désactivé'
      });
    }

    // Vérifier le mot de passe
    const isValidPassword = await technician.verifyPassword(password);
    
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Identifiants invalides'
      });
    }

    // Mettre à jour la dernière connexion
    await technician.updateLastLogin();

    // Générer le token JWT
    const token = generateTechnicianToken(technician);

    logger.info(`Connexion réussie: ${technician.email}`);

    res.json({
      success: true,
      message: 'Connexion réussie',
      data: {
        token,
        technician: technician.toPublicJSON()
      }
    });
  } catch (error) {
    logger.error('Erreur lors de la connexion:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// Route de vérification du token
router.get('/verify', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token requis'
      });
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const technician = await Technician.findById(decoded.technicianId);
    
    if (!technician || !technician.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Token invalide'
      });
    }

    res.json({
      success: true,
      data: {
        technician: technician.toPublicJSON()
      }
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token invalide ou expiré'
      });
    }

    logger.error('Erreur lors de la vérification du token:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

// Route de déconnexion (côté client principalement)
router.post('/logout', (req, res) => {
  // Avec JWT, la déconnexion se fait côté client en supprimant le token
  // On peut ajouter une blacklist de tokens si nécessaire
  res.json({
    success: true,
    message: 'Déconnexion réussie'
  });
});

// Route de changement de mot de passe
router.post('/change-password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Mot de passe actuel et nouveau mot de passe requis'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Le nouveau mot de passe doit contenir au moins 6 caractères'
      });
    }

    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token requis'
      });
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const technician = await Technician.findById(decoded.technicianId);
    
    if (!technician) {
      return res.status(401).json({
        success: false,
        message: 'Technicien non trouvé'
      });
    }

    // Vérifier le mot de passe actuel
    const isValidPassword = await technician.verifyPassword(currentPassword);
    
    if (!isValidPassword) {
      return res.status(400).json({
        success: false,
        message: 'Mot de passe actuel incorrect'
      });
    }

    // Mettre à jour le mot de passe
    await technician.updatePassword(newPassword);

    logger.info(`Mot de passe changé pour: ${technician.email}`);

    res.json({
      success: true,
      message: 'Mot de passe mis à jour avec succès'
    });
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token invalide ou expiré'
      });
    }

    logger.error('Erreur lors du changement de mot de passe:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
});

module.exports = router;
