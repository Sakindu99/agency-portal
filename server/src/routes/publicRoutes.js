import express from 'express';
import PortfolioItem from '../models/PortfolioItem.js';
import Inquiry from '../models/Inquiry.js';

const router = express.Router();

// GET /api/public/portfolio
router.get('/portfolio', async (req, res, next) => {
  try {
    const filter = { isPublished: true };

    if (req.query.featured === 'true') {
      filter.featured = true;
    }

    if (req.query.category && req.query.category !== 'All') {
      filter.category = String(req.query.category);
    }

    const items = await PortfolioItem.find(filter)
      .sort({ featured: -1, sortOrder: 1, createdAt: -1 })
      .lean();

    res.json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/public/inquiries
router.post('/inquiries', async (req, res, next) => {
  try {
    const { name, email, projectType, budgetRange, timeline, message } = req.body || {};

    if (!name || !email || !projectType || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, project type, and project description are required.',
      });
    }

    const inquiry = await Inquiry.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      projectType: String(projectType).trim(),
      budgetRange: budgetRange ? String(budgetRange).trim() : 'To be discussed',
      timeline: timeline ? String(timeline).trim() : 'Flexible',
      message: String(message).trim(),
    });

    return res.status(201).json({
      success: true,
      message: 'Thanks! Your project request has been received by our team.',
      data: {
        id: inquiry._id,
        name: inquiry.name,
        projectType: inquiry.projectType,
        createdAt: inquiry.createdAt,
      },
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const firstMsg = Object.values(err.errors)[0]?.message || 'Invalid inquiry data';
      return res.status(400).json({ success: false, message: firstMsg });
    }
    return next(err);
  }
});

export default router;
