import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getProviderStatus } from '../ai/provider.js';
import { TOOL_DECLARATIONS } from '../ai/tools.js';
import { runAssistant, summarizeConversation, suggestReplies } from '../ai/assistant.js';

export function createAiRouter(io) {
  const router = express.Router();
  router.use(authMiddleware);

  // Provider configuration status + registered tool metadata
  router.get('/status', (req, res) => {
    res.json({
      ...getProviderStatus(),
      tools: TOOL_DECLARATIONS.map((t) => ({ name: t.name, description: t.description }))
    });
  });

  // Ask @ai assistant with bounded ReAct tool loop.
  // Supports ?stream=true for Server-Sent Events (tool traces + final message).
  router.post('/ask', async (req, res) => {
    const { conversationId, prompt, postToChat = true } = req.body || {};
    const wantsStream = req.query.stream === 'true';

    if (!conversationId || !prompt || !String(prompt).trim()) {
      return res.status(400).json({ error: 'conversationId and prompt are required' });
    }

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      const writeEvent = (event, data) => {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      };

      try {
        writeEvent('status', { state: 'thinking' });
        const result = await runAssistant({
          conversationId,
          userId: req.user.id,
          prompt,
          postToChat,
          onEvent: (event, data) => writeEvent(event, data)
        });

        if (result.message && io) {
          io.to(`conv:${conversationId}`).emit('message:new', {
            conversationId,
            message: result.message
          });
        }

        writeEvent('done', result);
        res.end();
      } catch (err) {
        writeEvent('error', {
          error: err.message,
          code: err.code || 'AI_ERROR',
          statusCode: err.statusCode || 500
        });
        res.end();
      }
      return;
    }

    try {
      const result = await runAssistant({
        conversationId,
        userId: req.user.id,
        prompt,
        postToChat
      });

      if (result.message && io) {
        io.to(`conv:${conversationId}`).emit('message:new', {
          conversationId,
          message: result.message
        });
      }

      res.json(result);
    } catch (err) {
      res.status(err.statusCode || 500).json({
        error: err.message,
        code: err.code || 'AI_ERROR'
      });
    }
  });

  // Structured conversation summary (JSON schema validated + auto-repair retry)
  router.post('/summarize', async (req, res) => {
    try {
      const { conversationId } = req.body || {};
      if (!conversationId) {
        return res.status(400).json({ error: 'conversationId is required' });
      }
      const result = await summarizeConversation({
        conversationId,
        userId: req.user.id
      });
      res.json(result);
    } catch (err) {
      res.status(err.statusCode || 500).json({
        error: err.message,
        code: err.code || 'AI_ERROR'
      });
    }
  });

  // Grounded smart reply suggestions (strict JSON output)
  router.post('/suggest-replies', async (req, res) => {
    try {
      const { conversationId } = req.body || {};
      if (!conversationId) {
        return res.status(400).json({ error: 'conversationId is required' });
      }
      const result = await suggestReplies({
        conversationId,
        userId: req.user.id
      });
      res.json(result);
    } catch (err) {
      res.status(err.statusCode || 500).json({
        error: err.message,
        code: err.code || 'AI_ERROR'
      });
    }
  });

  return router;
}
