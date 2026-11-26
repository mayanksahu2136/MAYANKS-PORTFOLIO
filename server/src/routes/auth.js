const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const prisma = require('../lib/prisma');
const { syncAdminFromEnv } = require('../lib/syncAdminFromEnv');
const router = express.Router();

// POST /api/auth/login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: 'Invalid credentials' });

  try {
    await syncAdminFromEnv({ reloadFromEnvFile: process.env.NODE_ENV !== 'production' });
    const { email, password } = req.body;
    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin) return res.status(401).json({ error: 'Invalid email or password' });

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

    req.session.adminId = admin.id;
    req.session.adminEmail = admin.email;
    res.json({ message: 'Login successful', admin: { id: admin.id, email: admin.email, name: admin.name } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

// GET /api/auth/me
router.get('/me', async (req, res) => {
  if (!req.session.adminId) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const admin = await prisma.adminUser.findUnique({
      where: { id: req.session.adminId },
      select: { id: true, email: true, name: true },
    });
    if (!admin) return res.status(401).json({ error: 'Session invalid' });
    res.json(admin);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;
