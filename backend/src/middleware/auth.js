const jwt = require('jsonwebtoken');
const Technician = require('../models/Technician');
const logger = require('../utils/logger');

// Middleware d'authentification JWT
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token d\'accès requis'
      });
    }

    // Vérifier le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Récupérer le technicien
    const technician = await Technician.findById(decoded.technicianId);
    
    if (!technician) {
      return res.status(401).json({
        success: false,
        message: 'Token invalide - technicien non trouvé'
      });
    }

    if (!technician.is_active) {
      return res.status(401).json({
        success: false,
        message: 'Compte technicien désactivé'
      });
    }

    // Ajouter le technicien à la requête
    req.technician = technician;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token invalide'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expiré'
      });
    }

    logger.error('Erreur lors de l\'authentification:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
};

// Middleware d'authentification admin (pour les routes d'administration)
const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token d\'accès requis'
      });
    }

    // Vérifier le token admin
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    if (decoded.type !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès administrateur requis'
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token invalide'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expiré'
      });
    }

    logger.error('Erreur lors de l\'authentification admin:', error);
    return res.status(500).json({
      success: false,
      message: 'Erreur interne du serveur'
    });
  }
};

// Middleware optionnel d'authentification (ne bloque pas si pas de token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      if (decoded.technicianId) {
        const technician = await Technician.findById(decoded.technicianId);
        if (technician && technician.is_active) {
          req.technician = technician;
        }
      }
    }

    next();
  } catch (error) {
    // En cas d'erreur, on continue sans authentification
    next();
  }
};

// Générer un token JWT
const generateToken = (payload, expiresIn = process.env.JWT_EXPIRES_IN || '24h') => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
};

// Générer un token pour technicien
const generateTechnicianToken = (technician) => {
  return generateToken({
    technicianId: technician.id,
    email: technician.email,
    type: 'technician'
  });
};

// Générer un token pour admin
const generateAdminToken = (adminData) => {
  return generateToken({
    adminId: adminData.id,
    email: adminData.email,
    type: 'admin'
  });
};

module.exports = {
  authenticateToken,
  authenticateAdmin,
  optionalAuth,
  generateToken,
  generateTechnicianToken,
  generateAdminToken
};
