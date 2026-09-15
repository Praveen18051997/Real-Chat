import express from 'express';
import { db } from '../store/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
router.use(authMiddleware);

// Get paginated messages for a conversation
router.get('/conversations/:conversationId/messages', (req, res) => {
  try {
    const { conversationId } = req.params;
    const limit = parseInt(req.query.limit, 10) || 25;
    const before = req.query.before || null;

    const conv = db.getConversation(conversationId, req.user.id);
    if (!conv) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    if (!conv.participants.includes(req.user.id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const data = db.getMessages(conversationId, { limit, before });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Post a new message
router.post('/conversations/:conversationId/messages', (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content, type = 'text', attachments = [], replyTo = null, tempId } = req.body;

    if ((!content || !content.trim()) && (!attachments || attachments.length === 0)) {
      return res.status(400).json({ error: 'Message content or attachments required' });
    }

    const conv = db.getConversation(conversationId, req.user.id);
    if (!conv) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    if (!conv.participants.includes(req.user.id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const message = db.createMessage({
      conversationId,
      senderId: req.user.id,
      content: content ? content.trim() : '',
      type,
      attachments,
      replyTo
    });

    res.status(201).json({ message, tempId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Edit an existing message
router.patch('/messages/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const updated = db.updateMessage(id, req.user.id, content.trim());
    if (!updated) {
      return res.status(404).json({ error: 'Message not found' });
    }

    res.json({ message: updated });
  } catch (err) {
    res.status(err.message.includes('Unauthorized') ? 403 : 400).json({ error: err.message });
  }
});

// Delete a message (soft delete)
router.delete('/messages/:id', (req, res) => {
  try {
    const { id } = req.params;
    const deleted = db.deleteMessage(id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Message not found' });
    }

    res.json({ message: deleted });
  } catch (err) {
    res.status(err.message.includes('Unauthorized') ? 403 : 400).json({ error: err.message });
  }
});

// Toggle reaction
router.post('/messages/:id/reactions', (req, res) => {
  try {
    const { id } = req.params;
    const { emoji } = req.body;

    if (!emoji) {
      return res.status(400).json({ error: 'Emoji is required' });
    }

    const updated = db.toggleReaction(id, req.user.id, emoji);
    if (!updated) {
      return res.status(404).json({ error: 'Message not found' });
    }

    res.json({ message: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
