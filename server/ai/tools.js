// Tool declarations and safe executors grounded in E-Talk's conversation store.
// Every execution is strictly scoped to the requesting user's conversation.

import { db } from '../store/db.js';

export const TOOL_DECLARATIONS = [
  {
    name: 'search_messages',
    description:
      'Search non-deleted messages in the active conversation by keyword or phrase. Use when the user asks about a specific topic, file, decision, or past discussion.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Keyword or short phrase to match against message content.'
        },
        limit: {
          type: 'integer',
          description: 'Maximum number of matching messages to return (1-15).'
        }
      },
      required: ['query']
    }
  },
  {
    name: 'get_conversation_stats',
    description:
      'Return metadata and quantitative statistics for the active conversation: participant names/roles, total message count, unread count for the user, attachment counts, and top emoji reactions.',
    parameters: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'get_recent_messages',
    description:
      'Retrieve the most recent messages from the active conversation with message IDs, sender names, timestamps, and attachment names.',
    parameters: {
      type: 'object',
      properties: {
        count: {
          type: 'integer',
          description: 'Number of recent messages to fetch (1-30).'
        }
      }
    }
  },
  {
    name: 'list_action_items',
    description:
      'Extract candidate tasks, follow-ups, testing requests, and commitments mentioned in the active conversation, including sender name and message ID citations.',
    parameters: {
      type: 'object',
      properties: {
        limit: {
          type: 'integer',
          description: 'Maximum number of candidate action items to return (1-15).'
        }
      }
    }
  }
];

const ACTION_PATTERN =
  /\b(please|can you|could you|will|i'll|let's|need to|should|todo|action|verify|test|check|push|deploy|review|send|update|ready to)\b/i;

function clampInt(value, fallback, min, max) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function serializeMessageForTool(msg) {
  return {
    id: msg.id,
    sender: msg.sender?.name || msg.senderId,
    createdAt: msg.createdAt,
    type: msg.type,
    content: msg.content,
    attachments: (msg.attachments || []).map((a) => a.name).filter(Boolean),
    reactions: Object.entries(msg.reactions || {}).map(([emoji, users]) => `${emoji}x${users.length}`)
  };
}

/**
 * Safely executes a declared AI tool scoped to a verified conversation & user.
 */
export function executeTool(name, rawArgs = {}, { conversationId, userId }) {
  const conv = db.getConversation(conversationId, userId);
  if (!conv || !conv.participants.includes(userId)) {
    return { error: 'Conversation not found or unauthorized' };
  }

  const allMessages = db
    .getMessages(conversationId, { limit: 500 })
    .messages.filter((m) => !m.isDeleted);

  switch (name) {
    case 'search_messages': {
      const query = typeof rawArgs.query === 'string' ? rawArgs.query.trim() : '';
      const limit = clampInt(rawArgs.limit, 10, 1, 15);
      if (!query) {
        return { error: 'query must be a non-empty string' };
      }

      const q = query.toLowerCase();
      const matches = allMessages
        .filter((m) => {
          const textHit = (m.content || '').toLowerCase().includes(q);
          const attHit = (m.attachments || []).some((a) => (a.name || '').toLowerCase().includes(q));
          return textHit || attHit;
        })
        .slice(-limit)
        .map(serializeMessageForTool);

      return { query, matchCount: matches.length, matches };
    }

    case 'get_conversation_stats': {
      const lastRead = conv.lastReadTimestamps?.[userId]
        ? new Date(conv.lastReadTimestamps[userId])
        : new Date(0);
      const unreadCount = allMessages.filter(
        (m) => m.senderId !== userId && new Date(m.createdAt) > lastRead
      ).length;

      const bySender = {};
      const reactionTotals = {};
      let attachmentCount = 0;

      for (const m of allMessages) {
        const senderName = m.sender?.name || m.senderId;
        bySender[senderName] = (bySender[senderName] || 0) + 1;
        attachmentCount += (m.attachments || []).length;
        for (const [emoji, users] of Object.entries(m.reactions || {})) {
          reactionTotals[emoji] = (reactionTotals[emoji] || 0) + users.length;
        }
      }

      const topReactions = Object.entries(reactionTotals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([emoji, count]) => ({ emoji, count }));

      return {
        conversationId: conv.id,
        name: conv.name,
        type: conv.type,
        participantCount: (conv.participantsDetails || []).length,
        participants: (conv.participantsDetails || []).map((p) => ({
          id: p.id,
          name: p.name,
          bio: p.bio || null
        })),
        totalMessages: allMessages.length,
        unreadCount,
        attachmentCount,
        messagesBySender: bySender,
        topReactions
      };
    }

    case 'get_recent_messages': {
      const count = clampInt(rawArgs.count, 12, 1, 30);
      const recent = allMessages.slice(-count).map(serializeMessageForTool);
      return { count: recent.length, messages: recent };
    }

    case 'list_action_items': {
      const limit = clampInt(rawArgs.limit, 10, 1, 15);
      const candidates = allMessages
        .filter((m) => m.senderId !== 'user-ai' && ACTION_PATTERN.test(m.content || ''))
        .slice(-limit)
        .map((m) => ({
          sourceMessageId: m.id,
          ownerHint: m.sender?.name || m.senderId,
          createdAt: m.createdAt,
          excerpt: m.content
        }));

      return { candidateCount: candidates.length, items: candidates };
    }

    default:
      return { error: `Unknown tool: ${name}` };
  }
}
