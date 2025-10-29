const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Signature = require('../models/Signature');
const logger = require('../utils/logger');

// POST /api/signatures - sauver une signature
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { taskId, signatureBase64, signedBy } = req.body;
    if (!taskId || !signatureBase64 || !signedBy) {
      return res.status(400).json({ success: false, message: 'taskId, signatureBase64 et signedBy sont requis' });
    }

    // timestamp de signature (UTC)
    const signedOn = new Date().toISOString();
    const sig = await Signature.create({
      task_id: taskId,
      signature_base64: signatureBase64,
      signed_by: signedBy,
      signed_on: signedOn,
    });

    res.status(201).json({ success: true, data: sig });
  } catch (err) {
    logger.error('Erreur POST /api/signatures:', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/signatures/:taskId - récupérer signature
router.get('/:taskId', authenticateToken, async (req, res) => {
  try {
    const { taskId } = req.params;
    const sig = await Signature.findByTaskId(taskId);
    if (!sig) return res.status(404).json({ success: false, message: 'Signature introuvable' });
    res.json({ success: true, data: sig });
  } catch (err) {
    logger.error('Erreur GET /api/signatures/:taskId:', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// DELETE /api/signatures/:taskId - supprimer signature
router.delete('/:taskId', authenticateToken, async (req, res) => {
  try {
    const { taskId } = req.params;
    await Signature.deleteByTaskId(taskId);
    res.json({ success: true, message: 'Signature supprimée' });
  } catch (err) {
    logger.error('Erreur DELETE /api/signatures/:taskId:', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;


