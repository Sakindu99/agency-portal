import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Project from '../models/Project.js';
import WorkBoardItem from '../models/WorkBoardItem.js';
import Inquiry from '../models/Inquiry.js';
import PortfolioItem from '../models/PortfolioItem.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Strictly protect EVERY route in this file to authenticated Team Admins only
router.use(requireAuth, requireAdmin);

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Extracts a sensible starting dollar estimate from budget strings like:
 * "Under $500" -> 500, "$500 – $1,500" -> 1000, "$1,500 – $5,000" -> 3000, "$5,000+" -> 5000, "$800" -> 800
 */
function parseBudgetEstimate(rawBudget) {
  if (!rawBudget) return 0;
  const nums = String(rawBudget)
    .replace(/,/g, '')
    .match(/\d+/g)
    ?.map(Number)
    .filter((n) => !Number.isNaN(n));
  if (!nums || nums.length === 0) return 0;
  if (nums.length >= 2) {
    return Math.round(((nums[0] + nums[1]) / 2) / 100) * 100;
  }
  return nums[0];
}

async function resolveClientIdByEmail(email) {
  if (!email) return null;
  const clientUser = await User.findOne({
    email: String(email).trim().toLowerCase(),
    role: 'client',
  }).select('_id');
  return clientUser ? clientUser._id : null;
}

// ============================================================
// OVERVIEW & TEAM
// ============================================================

// GET /api/admin/overview
router.get('/overview', async (_req, res, next) => {
  try {
    const [
      projects,
      totalClients,
      availableWorksCount,
      upcomingWorksCount,
      newInquiriesCount,
      totalInquiriesCount,
      publishedPortfolioCount,
      recentInquiries,
    ] = await Promise.all([
      Project.find().sort({ updatedAt: -1 }).lean(),
      User.countDocuments({ role: 'client' }),
      WorkBoardItem.countDocuments({ category: 'available' }),
      WorkBoardItem.countDocuments({ category: 'upcoming' }),
      Inquiry.countDocuments({ status: 'new' }),
      Inquiry.countDocuments(),
      PortfolioItem.countDocuments({ isPublished: true }),
      Inquiry.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const activeProjectsCount = projects.filter((p) => p.status !== 'completed').length;
    const completedProjectsCount = projects.filter((p) => p.status === 'completed').length;

    let totalBilled = 0;
    let totalPaid = 0;
    let pendingPaymentsCount = 0;

    for (const p of projects) {
      const total = Number(p.payment?.totalAmount || 0);
      const paid = Number(p.payment?.amountPaid || 0);
      totalBilled += total;
      totalPaid += paid;
      if (p.payment?.status !== 'paid') {
        pendingPaymentsCount += 1;
      }
    }

    res.json({
      success: true,
      data: {
        stats: {
          totalProjects: projects.length,
          activeProjects: activeProjectsCount,
          completedProjects: completedProjectsCount,
          totalClients,
          availableWorks: availableWorksCount,
          upcomingWorks: upcomingWorksCount,
          newInquiries: newInquiriesCount,
          totalInquiries: totalInquiriesCount,
          publishedPortfolio: publishedPortfolioCount,
          pendingPaymentsCount,
          totalBilled,
          totalPaid,
          totalBalance: Math.max(0, totalBilled - totalPaid),
        },
        recentProjects: projects.slice(0, 5),
        recentInquiries,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/team
router.get('/team', async (_req, res, next) => {
  try {
    const admins = await User.find({ role: 'admin' })
      .select('fullName email title createdAt')
      .sort({ createdAt: 1 })
      .lean();
    res.json({ success: true, data: admins });
  } catch (err) {
    next(err);
  }
});

// ============================================================
// ALL CLIENT PROJECTS MANAGER
// ============================================================

// GET /api/admin/projects
router.get('/projects', async (req, res, next) => {
  try {
    const { search, status, paymentStatus } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = String(status);
    }

    if (paymentStatus && paymentStatus !== 'all') {
      filter['payment.status'] = String(paymentStatus);
    }

    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: rx }, { clientName: rx }, { clientEmail: rx }];
    }

    const projects = await Project.find(filter).sort({ updatedAt: -1 }).lean();
    res.json({ success: true, count: projects.length, data: projects });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/projects/:id
router.get('/projects/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    const project = await Project.findById(req.params.id).lean();
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    return res.json({ success: true, data: project });
  } catch (err) {
    return next(err);
  }
});

// POST /api/admin/projects
router.post('/projects', async (req, res, next) => {
  try {
    const {
      title,
      description,
      clientName,
      clientEmail,
      status,
      progressPercent,
      milestones,
      payment,
      dueDate,
      assignedMembers,
    } = req.body || {};

    if (!title || !clientName || !clientEmail) {
      return res.status(400).json({
        success: false,
        message: 'Project title, client name, and client email are required.',
      });
    }

    const normalizedEmail = String(clientEmail).trim().toLowerCase();
    const linkedClientId = await resolveClientIdByEmail(normalizedEmail);

    const project = await Project.create({
      title: String(title).trim(),
      description: description ? String(description).trim() : '',
      clientName: String(clientName).trim(),
      clientEmail: normalizedEmail,
      clientId: linkedClientId,
      status: status || 'discovery',
      progressPercent: Math.min(100, Math.max(0, Number(progressPercent) || 0)),
      milestones: Array.isArray(milestones) ? milestones : [],
      payment: {
        totalAmount: Number(payment?.totalAmount) || 0,
        amountPaid: Number(payment?.amountPaid) || 0,
        currency: payment?.currency ? String(payment.currency).trim().toUpperCase() : 'USD',
        status: payment?.status || 'unpaid',
        paymentLink: payment?.paymentLink ? String(payment.paymentLink).trim() : '',
        note:
          payment?.note !== undefined
            ? String(payment.note).trim()
            : 'Payment provider link will be shared here once ready.',
      },
      dueDate: dueDate || null,
      assignedMembers: Array.isArray(assignedMembers) ? assignedMembers : [],
    });

    return res.status(201).json({
      success: true,
      message: linkedClientId
        ? 'Project created and linked to existing client account.'
        : 'Project created. It will auto-link when the client signs up with that email.',
      data: project,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const msg = Object.values(err.errors)[0]?.message || 'Invalid project data.';
      return res.status(400).json({ success: false, message: msg });
    }
    return next(err);
  }
});

// PUT /api/admin/projects/:id
router.put('/projects/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const {
      title,
      description,
      clientName,
      clientEmail,
      status,
      progressPercent,
      milestones,
      payment,
      dueDate,
      assignedMembers,
    } = req.body || {};

    if (title !== undefined) project.title = String(title).trim();
    if (description !== undefined) project.description = String(description).trim();
    if (clientName !== undefined) project.clientName = String(clientName).trim();

    if (clientEmail !== undefined) {
      const normalized = String(clientEmail).trim().toLowerCase();
      if (normalized !== project.clientEmail) {
        project.clientEmail = normalized;
        project.clientId = await resolveClientIdByEmail(normalized);
      }
    }

    if (status !== undefined) project.status = status;
    if (progressPercent !== undefined) {
      project.progressPercent = Math.min(100, Math.max(0, Number(progressPercent) || 0));
    }

    if (Array.isArray(milestones)) {
      project.milestones = milestones.map((m) => ({
        _id: m._id && isValidObjectId(m._id) ? m._id : undefined,
        title: String(m.title || '').trim(),
        status: ['pending', 'in_progress', 'done'].includes(m.status) ? m.status : 'pending',
        dueDate: m.dueDate || null,
        completedAt: m.status === 'done' ? m.completedAt || new Date() : null,
      }));
    }

    if (payment && typeof payment === 'object') {
      project.payment = {
        totalAmount: Math.max(0, Number(payment.totalAmount) || 0),
        amountPaid: Math.max(0, Number(payment.amountPaid) || 0),
        currency: payment.currency ? String(payment.currency).trim().toUpperCase() : 'USD',
        status: ['unpaid', 'partial', 'paid'].includes(payment.status) ? payment.status : 'unpaid',
        paymentLink: payment.paymentLink ? String(payment.paymentLink).trim() : '',
        note: payment.note !== undefined ? String(payment.note).trim() : project.payment?.note || '',
      };
    }

    if (dueDate !== undefined) project.dueDate = dueDate || null;
    if (Array.isArray(assignedMembers)) project.assignedMembers = assignedMembers;

    await project.save();

    return res.json({
      success: true,
      message: 'Project updated successfully.',
      data: project,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const msg = Object.values(err.errors)[0]?.message || 'Invalid project update.';
      return res.status(400).json({ success: false, message: msg });
    }
    return next(err);
  }
});

// POST /api/admin/projects/:id/updates
router.post('/projects/:id/updates', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    const { message, previewUrl } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ success: false, message: 'Update message is required.' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    project.updates.unshift({
      authorId: req.user.id,
      authorName: req.user.fullName,
      message: String(message).trim(),
      previewUrl: previewUrl ? String(previewUrl).trim() : '',
      createdAt: new Date(),
    });

    await project.save();

    return res.status(201).json({
      success: true,
      message: 'Progress update posted.',
      data: project,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/projects/:id/updates/:updateId
router.delete('/projects/:id/updates/:updateId', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id) || !isValidObjectId(req.params.updateId)) {
      return res.status(404).json({ success: false, message: 'Update not found.' });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    project.updates = project.updates.filter((u) => u._id.toString() !== req.params.updateId);
    await project.save();

    return res.json({ success: true, message: 'Update deleted.', data: project });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/projects/:id
router.delete('/projects/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    return res.json({ success: true, message: 'Project deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ============================================================
// PRIVATE AVAILABLE & UPCOMING WORKS BOARD (ADMINS ONLY)
// ============================================================

// GET /api/admin/works
router.get('/works', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && ['available', 'upcoming'].includes(String(req.query.category))) {
      filter.category = String(req.query.category);
    }

    const items = await WorkBoardItem.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/works
router.post('/works', async (req, res, next) => {
  try {
    const {
      title,
      category,
      summary,
      clientHint,
      priority,
      statusLabel,
      timeline,
      estimatedBudget,
      tags,
      assignedMembers,
    } = req.body || {};

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Work item title is required.' });
    }

    const item = await WorkBoardItem.create({
      title: String(title).trim(),
      category: category === 'upcoming' ? 'upcoming' : 'available',
      summary: summary ? String(summary).trim() : '',
      clientHint: clientHint ? String(clientHint).trim() : '',
      priority: ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
      statusLabel: statusLabel ? String(statusLabel).trim() : 'Open',
      timeline: timeline ? String(timeline).trim() : '',
      estimatedBudget: estimatedBudget ? String(estimatedBudget).trim() : '',
      tags: Array.isArray(tags) ? tags : [],
      assignedMembers: Array.isArray(assignedMembers) ? assignedMembers : [],
    });

    return res.status(201).json({
      success: true,
      message: 'Private work item added.',
      data: item,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/admin/works/:id
router.put('/works/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Work item not found.' });
    }

    const item = await WorkBoardItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Work item not found.' });
    }

    const fields = [
      'title',
      'category',
      'summary',
      'clientHint',
      'priority',
      'statusLabel',
      'timeline',
      'estimatedBudget',
      'tags',
      'assignedMembers',
    ];

    for (const key of fields) {
      if (req.body?.[key] !== undefined) {
        item[key] = req.body[key];
      }
    }

    await item.save();
    return res.json({ success: true, message: 'Work item updated.', data: item });
  } catch (err) {
    return next(err);
  }
});

// POST /api/admin/works/:id/convert — Convert private work item into an active Client Project
router.post('/works/:id/convert', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Work item not found.' });
    }

    const { clientName, clientEmail, totalAmount } = req.body || {};
    if (!clientName || !clientEmail) {
      return res.status(400).json({
        success: false,
        message: 'Client name and client email are required to convert into a project.',
      });
    }

    const item = await WorkBoardItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Work item not found.' });
    }

    const normalizedEmail = String(clientEmail).trim().toLowerCase();
    const linkedClientId = await resolveClientIdByEmail(normalizedEmail);

    const project = await Project.create({
      title: item.title,
      description: item.summary,
      clientName: String(clientName).trim(),
      clientEmail: normalizedEmail,
      clientId: linkedClientId,
      status: 'discovery',
      progressPercent: 5,
      assignedMembers: item.assignedMembers || [],
      payment: {
        totalAmount: Math.max(0, Number(totalAmount) || 0),
        amountPaid: 0,
        currency: 'USD',
        status: 'unpaid',
        paymentLink: '',
        note: 'Payment provider link will be shared here once ready.',
      },
      milestones: [
        { title: 'Discovery & Requirements', status: 'in_progress' },
        { title: 'UI/UX Design & Architecture', status: 'pending' },
        { title: 'Development & Integration', status: 'pending' },
        { title: 'Testing & Launch', status: 'pending' },
      ],
    });

    await WorkBoardItem.findByIdAndDelete(item._id);

    return res.status(201).json({
      success: true,
      message: 'Converted to active client project.',
      data: project,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/works/:id
router.delete('/works/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Work item not found.' });
    }
    const deleted = await WorkBoardItem.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Work item not found.' });
    }
    return res.json({ success: true, message: 'Work item deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ============================================================
// INQUIRIES INBOX
// ============================================================

// GET /api/admin/inquiries
router.get('/inquiries', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ['new', 'reviewed', 'converted'].includes(String(req.query.status))) {
      filter.status = String(req.query.status);
    }
    const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: inquiries.length, data: inquiries });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/inquiries/:id
router.patch('/inquiries/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }
    const { status } = req.body || {};
    if (!['new', 'reviewed', 'converted'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid inquiry status.' });
    }
    const updated = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).lean();
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }
    return res.json({ success: true, data: updated });
  } catch (err) {
    return next(err);
  }
});

// POST /api/admin/inquiries/:id/convert — Convert inquiry to active client project with budget
router.post('/inquiries/:id/convert', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }
    const inquiry = await Inquiry.findById(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }

    const { title, totalAmount, currency } = req.body || {};
    const parsedAmount =
      totalAmount !== undefined && totalAmount !== '' && totalAmount !== null
        ? Math.max(0, Number(totalAmount) || 0)
        : parseBudgetEstimate(inquiry.budgetRange);

    const linkedClientId = await resolveClientIdByEmail(inquiry.email);

    const project = await Project.create({
      title: title && String(title).trim() ? String(title).trim() : `${inquiry.projectType} — ${inquiry.name}`,
      description: inquiry.message,
      clientName: inquiry.name,
      clientEmail: inquiry.email,
      clientId: linkedClientId,
      status: 'discovery',
      progressPercent: 5,
      milestones: [
        { title: 'Discovery & Scope Review', status: 'in_progress' },
        { title: 'Design & Wireframes', status: 'pending' },
        { title: 'Development', status: 'pending' },
        { title: 'QA & Handover', status: 'pending' },
      ],
      payment: {
        totalAmount: parsedAmount,
        amountPaid: 0,
        currency: currency ? String(currency).trim().toUpperCase() : 'USD',
        status: 'unpaid',
        paymentLink: '',
        note: `Estimated budget from inquiry: ${inquiry.budgetRange || 'To be discussed'}`,
      },
    });

    inquiry.status = 'converted';
    await inquiry.save();

    return res.status(201).json({
      success: true,
      message: 'Inquiry converted into a client project.',
      data: project,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/inquiries/:id
router.delete('/inquiries/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }
    const deleted = await Inquiry.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }
    return res.json({ success: true, message: 'Inquiry deleted.' });
  } catch (err) {
    return next(err);
  }
});

// ============================================================
// PORTFOLIO MANAGER (Public Showcase CRUD)
// ============================================================

// GET /api/admin/portfolio
router.get('/portfolio', async (_req, res, next) => {
  try {
    const items = await PortfolioItem.find().sort({ featured: -1, sortOrder: 1, createdAt: -1 }).lean();
    res.json({ success: true, count: items.length, data: items });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/portfolio
router.post('/portfolio', async (req, res, next) => {
  try {
    const { title, summary, category, clientType, techStack, liveUrl, featured, isPublished } =
      req.body || {};

    if (!title || !summary) {
      return res.status(400).json({ success: false, message: 'Title and summary are required.' });
    }

    const item = await PortfolioItem.create({
      title: String(title).trim(),
      summary: String(summary).trim(),
      category: category || 'Web App',
      clientType: clientType ? String(clientType).trim() : 'Client Project',
      techStack: Array.isArray(techStack) ? techStack : [],
      liveUrl: liveUrl ? String(liveUrl).trim() : '',
      featured: Boolean(featured),
      isPublished: isPublished !== false,
    });

    return res.status(201).json({ success: true, message: 'Portfolio item created.', data: item });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/admin/portfolio/:id
router.put('/portfolio/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Portfolio item not found.' });
    }
    const updated = await PortfolioItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Portfolio item not found.' });
    }
    return res.json({ success: true, message: 'Portfolio item updated.', data: updated });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/admin/portfolio/:id
router.delete('/portfolio/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Portfolio item not found.' });
    }
    const deleted = await PortfolioItem.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Portfolio item not found.' });
    }
    return res.json({ success: true, message: 'Portfolio item deleted.' });
  } catch (err) {
    return next(err);
  }
});

export default router;
