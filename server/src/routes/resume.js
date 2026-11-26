const express = require('express');
const path = require('path');
const fs = require('fs');
const prisma = require('../lib/prisma');
const { requireAdmin } = require('../middleware/auth');
const { uploadPdf, uploadDir } = require('../middleware/upload');
const router = express.Router();

// GET /api/resume — public, returns active resume metadata
router.get('/', async (req, res) => {
  try {
    const resume = await prisma.resume.findFirst({ where: { published: true }, orderBy: { uploadedAt: 'desc' } });
    if (!resume) return res.status(404).json({ error: 'No resume available' });
    res.json(resume);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/resume/all — admin
router.get('/all', requireAdmin, async (req, res) => {
  try {
    const resumes = await prisma.resume.findMany({ orderBy: { uploadedAt: 'desc' } });
    res.json(resumes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/resume/download — public, download active resume
router.get('/download', async (req, res) => {
  try {
    const resume = await prisma.resume.findFirst({ where: { published: true }, orderBy: { uploadedAt: 'desc' } });
    if (!resume) return res.status(404).json({ error: 'No resume available' });
    const filePath = path.join(uploadDir, path.basename(resume.fileUrl));
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found on disk' });
    // Sanitize filename for Content-Disposition
    const safeName = resume.originalName.replace(/[^\w\s\-().]/g, '').trim() || 'Resume.pdf';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
    res.setHeader('Cache-Control', 'no-cache');
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/resume/view — public, view/stream active resume
router.get('/view', async (req, res) => {
  try {
    const resume = await prisma.resume.findFirst({ where: { published: true }, orderBy: { uploadedAt: 'desc' } });
    if (!resume) return res.status(404).json({ error: 'No resume available' });
    const filePath = path.join(uploadDir, path.basename(resume.fileUrl));
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found on disk' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${resume.originalName}"`);
    fs.createReadStream(filePath).pipe(res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/resume/upload — admin
router.post('/upload', requireAdmin, uploadPdf.single('resume'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No PDF uploaded' });
    // Unpublish all previous
    await prisma.resume.updateMany({ data: { published: false } });
    const resume = await prisma.resume.create({
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        fileUrl: `/uploads/${req.file.filename}`,
        fileSize: req.file.size,
        description: req.body.description || '',
        versionNotes: req.body.versionNotes || '',
        published: true,
      },
    });
    res.status(201).json(resume);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/resume/:id/publish — admin
router.put('/:id/publish', requireAdmin, async (req, res) => {
  try {
    await prisma.resume.updateMany({ data: { published: false } });
    const resume = await prisma.resume.update({ where: { id: req.params.id }, data: { published: true } });
    res.json(resume);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/resume/:id — admin
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const resume = await prisma.resume.findUnique({ where: { id: req.params.id } });
    if (!resume) return res.status(404).json({ error: 'Not found' });
    const filePath = path.join(uploadDir, path.basename(resume.fileUrl));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await prisma.resume.delete({ where: { id: req.params.id } });
    res.json({ message: 'Resume deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
