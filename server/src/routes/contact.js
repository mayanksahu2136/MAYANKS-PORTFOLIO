const express = require('express');
const { body, validationResult } = require('express-validator');
const prisma = require('../lib/prisma');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();

// POST /api/contact — public
router.post('/', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { name, email, subject, message, company, reason } = req.body;
    const msg = await prisma.contactMessage.create({
      data: { name, email, subject, message, company, reason },
    });
    res.status(201).json({ message: 'Message sent successfully', id: msg.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/contact — admin, get all messages
router.get('/', requireAdmin, async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status } : {};
    const messages = await prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/contact/stats — admin
router.get('/stats', requireAdmin, async (req, res) => {
  try {
    const [total, newCount, read, archived] = await Promise.all([
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { status: 'new' } }),
      prisma.contactMessage.count({ where: { status: 'read' } }),
      prisma.contactMessage.count({ where: { status: 'archived' } }),
    ]);
    res.json({ total, new: newCount, read, archived });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/contact/:id — admin
router.get('/:id', requireAdmin, async (req, res) => {
  try {
    const msg = await prisma.contactMessage.findUnique({ where: { id: req.params.id } });
    if (!msg) return res.status(404).json({ error: 'Not found' });
    // Auto-mark as read
    if (msg.status === 'new') {
      await prisma.contactMessage.update({
        where: { id: msg.id },
        data: { status: 'read', readAt: new Date() },
      });
      msg.status = 'read';
    }
    res.json(msg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/contact/:id/status — admin
router.put('/:id/status', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['new', 'read', 'archived'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const msg = await prisma.contactMessage.update({
      where: { id: req.params.id },
      data: { status, readAt: status === 'read' ? new Date() : undefined },
    });
    res.json(msg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/contact/:id — admin
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await prisma.contactMessage.delete({ where: { id: req.params.id } });
    res.json({ message: 'Message deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
