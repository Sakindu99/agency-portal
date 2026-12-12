import express from 'express';
import mongoose from 'mongoose';
import Project from '../models/Project.js';
import {
  buildClientProjectFilter,
  requireAuth,
  requireClient,
} from '../middleware/authMiddleware.js';

const router = express.Router();

// Strictly require an authenticated Client account for every route here
router.use(requireAuth, requireClient);

// GET /api/portal/projects — Returns ONLY projects belonging to the logged-in client
router.get('/projects', async (req, res, next) => {
  try {
    const scope = buildClientProjectFilter(req.user);

    // Opportunistically ensure clientId is linked if matched by email
    await Project.updateMany(
      { clientEmail: req.user.email.toLowerCase(), clientId: null },
      { $set: { clientId: req.user.id } }
    );

    const projects = await Project.find(scope).sort({ updatedAt: -1 }).lean();

    let totalBalance = 0;
    for (const p of projects) {
      const total = Number(p.payment?.totalAmount || 0);
      const paid = Number(p.payment?.amountPaid || 0);
      totalBalance += Math.max(0, total - paid);
    }

    res.json({
      success: true,
      count: projects.length,
      summary: {
        totalProjects: projects.length,
        activeProjects: projects.filter((p) => p.status !== 'completed').length,
        completedProjects: projects.filter((p) => p.status === 'completed').length,
        totalBalance,
      },
      data: projects,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/portal/projects/:id — Strictly isolated single-project lookup
router.get('/projects/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    const scope = buildClientProjectFilter(req.user);
    const project = await Project.findOne({
      _id: req.params.id,
      ...scope,
    }).lean();

    // Always return 404 (never 403) so another client's project ID existence is never leaked
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found.',
      });
    }

    return res.json({
      success: true,
      data: project,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
