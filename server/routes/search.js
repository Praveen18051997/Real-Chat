import express from 'express';
import { db } from '../store/db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
router.use(authMiddleware);

// Debounced message search
router.get('/', (req, res) => {
  try {
    const { q, conversationId } = req.query;
    if (!q || !q.trim()) {
      return res.json({ results: [] });
    }

    const results = db.searchMessages(q, conversationId, req.user.id);
    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
