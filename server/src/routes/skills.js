const express = require('express');
const prisma = require('../lib/prisma');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

// GET /api/skills (public)
router.get('/', async (req, res) => {
  try {
    const categories = await prisma.skillCategory.findMany({
      where: { visible: true },
      include: { skills: { where: { visible: true }, orderBy: { displayOrder: 'asc' } } },
      orderBy: { displayOrder: 'asc' },
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/skills/all (admin)
router.get('/all', requireAdmin, async (req, res) => {
  try {
    const categories = await prisma.skillCategory.findMany({
      include: { skills: { orderBy: { displayOrder: 'asc' } } },
      orderBy: { displayOrder: 'asc' },
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/skills/category (admin)
router.post('/category', requireAdmin, async (req, res) => {
  try {
    const cat = await prisma.skillCategory.create({ data: req.body });
    res.status(201).json(cat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/skills/category/:id (admin)
router.put('/category/:id', requireAdmin, async (req, res) => {
  try {
    const cat = await prisma.skillCategory.update({ where: { id: req.params.id }, data: req.body });
    res.json(cat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/skills/category/:id (admin)
router.delete('/category/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.skillCategory.delete({ where: { id: req.params.id } });
    res.json({ message: 'Category deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/skills (add skill to category) (admin)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const skill = await prisma.skill.create({ data: req.body });
    res.status(201).json(skill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/skills/:id (admin)
router.put('/:id', requireAdmin, async (req, res) => {
  try {
    const skill = await prisma.skill.update({ where: { id: req.params.id }, data: req.body });
    res.json(skill);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/skills/:id (admin)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.skill.delete({ where: { id: req.params.id } });
    res.json({ message: 'Skill deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
