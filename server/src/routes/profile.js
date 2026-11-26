const express = require('express');
const { body, validationResult } = require('express-validator');
const prisma = require('../lib/prisma');
const { requireAdmin } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');
const router = express.Router();

// GET /api/profile (public)
router.get('/', async (req, res) => {
  try {
    const profile = await prisma.profile.findFirst();
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/profile (admin)
router.put('/', requireAdmin, [
  body('name').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const existing = await prisma.profile.findFirst();
    const data = { ...req.body };
    delete data.id;
    let profile;
    if (existing) {
      profile = await prisma.profile.update({ where: { id: existing.id }, data });
    } else {
      profile = await prisma.profile.create({ data });
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/profile/image (admin)
router.post('/image', requireAdmin, uploadImage.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const url = `/uploads/${req.file.filename}`;
    const profile = await prisma.profile.findFirst();
    if (profile) {
      await prisma.profile.update({ where: { id: profile.id }, data: { profileImageUrl: url } });
    }
    res.json({ url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
