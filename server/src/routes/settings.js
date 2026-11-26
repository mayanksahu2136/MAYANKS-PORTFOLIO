const express = require('express');
const prisma = require('../lib/prisma');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

// GET /api/settings — public (non-sensitive only)
router.get('/', async (req, res) => {
  try {
    let settings = await prisma.websiteSettings.findFirst();
    if (!settings) {
      settings = await prisma.websiteSettings.create({ data: {} });
    }
    // Strip internal fields for public
    const { id, ...pub } = settings;
    res.json(pub);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/settings — admin
router.put('/', requireAdmin, async (req, res) => {
  try {
    let settings = await prisma.websiteSettings.findFirst();
    const data = { ...req.body }; delete data.id;
    if (settings) {
      settings = await prisma.websiteSettings.update({ where: { id: settings.id }, data });
    } else {
      settings = await prisma.websiteSettings.create({ data });
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
