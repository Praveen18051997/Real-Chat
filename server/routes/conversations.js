import express from 'express';
import { db } from '../store/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
router.use(authMiddleware);

// Get all conversations for current user
router.get('/', (req, res) => {
  try {
    const conversations = db.getConversationsForUser(req.user.id);
    res.json({ conversations });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single conversation details
router.get('/:id', (req, res) => {
  try {
    const conversation = db.getConversation(req.params.id, req.user.id);
    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    if (!conversation.participants.includes(req.user.id)) {
      return res.status(403).json({ error: 'Not a member of this conversation' });
    }
    res.json({ conversation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new conversation (1:1 or Group)
router.post('/', (req, res) => {
  try {
    const { type, name, avatar, description, participants } = req.body;

    if (!participants || !Array.isArray(participants) || participants.length === 0) {
      return res.status(400).json({ error: 'Participants array is required' });
    }

    // Ensure current user is included in participants
    const allParticipants = Array.from(new Set([...participants, req.user.id]));

    if (type === 'group' && !name) {
      return res.status(400).json({ error: 'Group name is required for group chats' });
    }

    const conversation = db.createConversation({
      type: type || (allParticipants.length > 2 ? 'group' : 'direct'),
      name,
      avatar,
      description,
      participants: allParticipants,
      adminId: req.user.id
    });

    res.status(201).json({ conversation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark conversation as read
router.post('/:id/read', (req, res) => {
  try {
    const result = db.markConversationRead(req.params.id, req.user.id);
    if (!result) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a conversation
router.delete('/:id', (req, res) => {
  try {
    const result = db.deleteConversation(req.params.id, req.user.id);
    if (!result) {
      return res.status(404).json({ error: 'Conversation not found' });
    }
    res.json({ success: true, conversationId: req.params.id });
  } catch (err) {
    res.status(err.message.includes('Unauthorized') ? 403 : 500).json({ error: err.message });
  }
});

export default router;
