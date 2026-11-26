const express = require('express');
const prisma = require('../lib/prisma');
const { requireAdmin } = require('../middleware/auth');
const { uploadAny } = require('../middleware/upload');
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const items = await prisma.certification.findMany({
      where: { published: true },
      orderBy: { displayOrder: 'asc' },
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/all', requireAdmin, async (req, res) => {
  try {
    const items = await prisma.certification.findMany({ orderBy: { displayOrder: 'asc' } });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const item = await prisma.certification.create({ data: req.body });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const data = { ...req.body }; delete data.id; delete data.createdAt;
    const item = await prisma.certification.update({ where: { id: req.params.id }, data });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.certification.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// File upload for a certificate
router.post('/:id/file', requireAdmin, uploadAny.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const url = `/uploads/${req.file.filename}`;
    const item = await prisma.certification.update({ where: { id: req.params.id }, data: { fileUrl: url } });
    res.json({ url, item });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
