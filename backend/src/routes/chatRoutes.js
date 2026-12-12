import express from 'express';
import ChatSession from '../models/ChatSession.js';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';
import { generateWebsiteChatReply } from '../services/aiChatService.js';

const router = express.Router();
const MAX_STORED_MESSAGES = 40;

// GET /api/chat/history — Logged-in user's isolated chat history
router.get('/history', requireAuth, async (req, res, next) => {
  try {
    const session = await ChatSession.findOne({ userId: req.user.id }).lean();
    res.json({
      success: true,
      data: session?.messages || [],
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/chat/history — Clear logged-in user's chat history
router.delete('/history', requireAuth, async (req, res, next) => {
  try {
    await ChatSession.findOneAndUpdate(
      { userId: req.user.id },
      { $set: { messages: [] } },
      { upsert: false }
    );
    res.json({ success: true, message: 'Chat history cleared.' });
  } catch (err) {
    next(err);
  }
});

// POST /api/chat/message — Accessible by both Public Visitors and Logged-In Clients
router.post('/message', optionalAuth, async (req, res, next) => {
  try {
    const { message, history } = req.body || {};
    const trimmed = String(message || '').trim();

    if (!trimmed) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a message about the website you want to build.',
      });
    }

    if (trimmed.length > 1500) {
      return res.status(400).json({
        success: false,
        message: 'Message is too long (maximum 1,500 characters).',
      });
    }

    // Load persisted context for logged-in users, or sanitized recent context for guests
    let contextHistory = [];
    let userSession = null;

    if (req.user) {
      userSession = await ChatSession.findOne({ userId: req.user.id });
      contextHistory = (userSession?.messages || []).slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      }));
    } else if (Array.isArray(history)) {
      contextHistory = history
        .slice(-10)
        .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .map((m) => ({
          role: m.role,
          content: m.content.slice(0, 2000),
        }));
    }

    const result = await generateWebsiteChatReply({
      message: trimmed,
      history: contextHistory,
    });

    // Persist conversation cleanly for logged-in users (strictly scoped by req.user.id)
    if (req.user) {
      const nextMessages = [
        ...(userSession?.messages || []),
        {
          role: 'user',
          content: trimmed,
          blockedOffTopic: false,
          provider: 'client',
          createdAt: new Date(),
        },
        {
          role: 'assistant',
          content: result.reply,
          blockedOffTopic: Boolean(result.blockedOffTopic),
          provider: result.provider,
          createdAt: new Date(),
        },
      ].slice(-MAX_STORED_MESSAGES);

      await ChatSession.findOneAndUpdate(
        { userId: req.user.id },
        { $set: { messages: nextMessages } },
        { upsert: true, new: true }
      );
    }

    return res.json({
      success: true,
      data: {
        role: 'assistant',
        content: result.reply,
        blockedOffTopic: Boolean(result.blockedOffTopic),
        provider: result.provider,
        createdAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
