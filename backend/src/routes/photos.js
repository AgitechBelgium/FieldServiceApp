const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Photo = require('../models/Photo');
const logger = require('../utils/logger');

// POST /api/photos - sauvegarder une photo
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { taskId, photoBase64, description, fileName, fileSize, mimeType } = req.body;
    if (!taskId || !photoBase64) {
      return res.status(400).json({ success: false, message: 'taskId et photoBase64 sont requis' });
    }
    const photo = await Photo.create({
      task_id: taskId,
      photo_base64: photoBase64,
      description,
      file_name: fileName,
      file_size: fileSize,
      mime_type: mimeType,
    });
    res.status(201).json({ success: true, data: photo });
  } catch (err) {
    logger.error('Erreur POST /api/photos:', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET /api/photos/task/:taskId - récupérer photos d'une tâche
router.get('/task/:taskId', authenticateToken, async (req, res) => {
  try {
    const { taskId } = req.params;
    const list = await Photo.findByTask(taskId);
    res.json({ success: true, data: list });
  } catch (err) {
    logger.error('Erreur GET /api/photos/task/:taskId:', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// DELETE /api/photos/:photoId - supprimer une photo
router.delete('/:photoId', authenticateToken, async (req, res) => {
  try {
    const { photoId } = req.params;
    await Photo.delete(photoId);
    res.json({ success: true, message: 'Photo supprimée' });
  } catch (err) {
    logger.error('Erreur DELETE /api/photos/:photoId:', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;


