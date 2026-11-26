const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const { uploadImage, uploadAny, uploadDir } = require('../middleware/upload');
const path = require('path');
const fs = require('fs');
const router = express.Router();

// POST /api/upload/image — admin
router.post('/image', requireAdmin, uploadImage.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
  res.json({ url: `/uploads/${req.file.filename}`, filename: req.file.filename, originalName: req.file.originalname, size: req.file.size });
});

// POST /api/upload/file — admin (image or pdf)
router.post('/file', requireAdmin, uploadAny.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ url: `/uploads/${req.file.filename}`, filename: req.file.filename, originalName: req.file.originalname, size: req.file.size, mimetype: req.file.mimetype });
});

// DELETE /api/upload/:filename — admin
router.delete('/:filename', requireAdmin, (req, res) => {
  const filename = req.params.filename;
  // Security: prevent path traversal
  if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
    return res.status(400).json({ error: 'Invalid filename' });
  }
  const filePath = path.join(uploadDir, filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    return res.json({ message: 'File deleted' });
  }
  res.status(404).json({ error: 'File not found' });
});

module.exports = router;
