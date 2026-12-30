// ReAct-style AI assistant orchestrator with bounded tool loop, structured outputs,
// JSON repair retry, context budgeting, and safety guardrails.

import { db } from '../store/db.js';
import { generateCompletion } from './provider.js';
import { TOOL_DECLARATIONS, executeTool } from './tools.js';
import {
  SYSTEM_PROMPTS,
  buildContextWindow,
  checkPromptInjectionRisk,
  extractJsonObject,
  validateSummaryPayload,
  validateSmartRepliesPayload
} from './context.js';

const MAX_TOOL_STEPS = 4;

function getVerifiedConversationMessages(conversationId, userId) {
  const conv = db.getConversation(conversationId, userId);
  if (!conv || !conv.participants.includes(userId)) {
    const err = new Error('Conversation not found or unauthorized');
    err.statusCode = 403;
    throw err;
  }
  const { messages } = db.getMessages(conversationId, { limit: 200 });
  return { conv, messages };
}

/**
 * Runs a bounded ReAct tool-calling loop over the active conversation.
 * Optionally accepts a custom `completionFn` for automated evaluation/testing.
 */
export async function runAssistant({
  conversationId,
  userId,
  prompt,
  onEvent = null,
  postToChat = true,
  completionFn = generateCompletion
}) {
  const cleanPrompt = String(prompt || '').trim();
  if (!cleanPrompt) {
    const err = new Error('Prompt cannot be empty');
    err.statusCode = 400;
    throw err;
  }

  const { conv, messages } = getVerifiedConversationMessages(conversationId, userId);
  const injectionRisk = checkPromptInjectionRisk(cleanPrompt);
  const context = buildContextWindow(messages, { maxTokens: 1200 });
  const toolTrace = [];

  const llmMessages = [
    {
      role: 'user',
      content: [
        `Active conversation: "${conv.name}" (${conv.type}, ${conv.participants.length} participants).`,
        `Recent conversation snapshot (${context.includedCount}/${context.totalAvailable} messages, ~${context.estimatedTokens} tokens):`,
        context.transcript || '(No messages yet)',
        '',
        `User request: ${cleanPrompt}`
      ].join('\n')
    }
  ];

  let finalText = '';
  let lastMeta = { provider: null, model: null };
  let totalLatencyMs = 0;

  for (let step = 0; step < MAX_TOOL_STEPS; step++) {
    const completion = await completionFn({
      systemPrompt: SYSTEM_PROMPTS.assistant,
      messages: llmMessages,
      tools: TOOL_DECLARATIONS,
      temperature: 0.2,
      maxTokens: 700
    });

    totalLatencyMs += completion.latencyMs || 0;
    lastMeta = { provider: completion.provider, model: completion.model };

    if (!completion.toolCalls || completion.toolCalls.length === 0) {
      finalText = completion.text || 'I could not generate a grounded response from this conversation.';
      break;
    }

    // Record assistant tool-call turn (preserving provider-specific fields such as Gemini thoughtSignature)
    llmMessages.push({
      role: 'assistant',
      content: completion.text || '',
      toolCalls: completion.toolCalls,
      ...(completion.rawGeminiParts ? { rawGeminiParts: completion.rawGeminiParts } : {})
    });

    // Execute every requested tool safely and feed results back
    for (const call of completion.toolCalls) {
      if (onEvent) onEvent('tool_call', { name: call.name, args: call.args });
      const result = executeTool(call.name, call.args, { conversationId, userId });
      const traceEntry = {
        step: step + 1,
        tool: call.name,
        args: call.args || {},
        ok: !result.error
      };
      toolTrace.push(traceEntry);
      if (onEvent) onEvent('tool_result', { ...traceEntry, summaryKeys: Object.keys(result) });

      llmMessages.push({
        role: 'tool',
        toolCallId: call.id,
        name: call.name,
        result
      });
    }
  }

  if (!finalText) {
    finalText = 'Reached maximum tool steps before finalizing an answer. Try asking a more specific question.';
  }

  const metadata = {
    isAI: true,
    provider: lastMeta.provider,
    model: lastMeta.model,
    latencyMs: totalLatencyMs,
    toolTrace,
    contextStats: {
      includedCount: context.includedCount,
      totalAvailable: context.totalAvailable,
      truncatedCount: context.truncatedCount,
      estimatedTokens: context.estimatedTokens
    },
    injectionFlagged: injectionRisk.flagged
  };

  let savedMessage = null;
  if (postToChat) {
    savedMessage = db.createMessage({
      conversationId,
      senderId: 'user-ai',
      content: finalText,
      type: 'text',
      metadata
    });
  }

  return { answer: finalText, message: savedMessage, metadata };
}

/**
 * Generates a structured JSON summary of a conversation with one automatic repair retry.
 */
export async function summarizeConversation({
  conversationId,
  userId,
  completionFn = generateCompletion
}) {
  const { conv, messages } = getVerifiedConversationMessages(conversationId, userId);
  const context = buildContextWindow(messages, { maxTokens: 2000, excludeAi: true });

  const baseUserMessage = {
    role: 'user',
    content: `Conversation: "${conv.name}" (${conv.type})\n\nTranscript:\n${context.transcript || '(empty)'}`
  };

  let totalLatencyMs = 0;
  let lastMeta = { provider: null, model: null };
  let repairAttempted = false;

  const attempt = async (promptMessages) => {
    const res = await completionFn({
      systemPrompt: SYSTEM_PROMPTS.summary,
      messages: promptMessages,
      jsonMode: true,
      temperature: 0.1,
      maxTokens: 700
    });
    totalLatencyMs += res.latencyMs || 0;
    lastMeta = { provider: res.provider, model: res.model };
    return validateSummaryPayload(extractJsonObject(res.text));
  };

  let validated = await attempt([baseUserMessage]);

  if (!validated.valid) {
    repairAttempted = true;
    validated = await attempt([
      baseUserMessage,
      {
        role: 'user',
        content: `Your previous response failed JSON schema validation (${validated.error}). Return ONLY a valid JSON object matching the required schema.`
      }
    ]);
  }

  if (!validated.valid) {
    const err = new Error(`Structured summary validation failed: ${validated.error}`);
    err.statusCode = 502;
    throw err;
  }

  return {
    ...validated.data,
    metadata: {
      provider: lastMeta.provider,
      model: lastMeta.model,
      latencyMs: totalLatencyMs,
      repairAttempted,
      contextStats: {
        includedCount: context.includedCount,
        totalAvailable: context.totalAvailable,
        truncatedCount: context.truncatedCount,
        estimatedTokens: context.estimatedTokens,
        tokenBudget: context.tokenBudget
      }
    }
  };
}

/**
 * Generates 3 grounded smart reply suggestions in strict JSON format.
 */
export async function suggestReplies({
  conversationId,
  userId,
  completionFn = generateCompletion
}) {
  const { conv, messages } = getVerifiedConversationMessages(conversationId, userId);
  const user = db.getUser(userId);
  const context = buildContextWindow(messages, { maxTokens: 900, excludeAi: true });

  const completion = await completionFn({
    systemPrompt: SYSTEM_PROMPTS.smartReplies,
    messages: [
      {
        role: 'user',
        content: `You are helping ${user?.name || 'the user'} reply in "${conv.name}".\n\nRecent messages:\n${context.transcript || '(empty)'}`
      }
    ],
    jsonMode: true,
    temperature: 0.4,
    maxTokens: 320
  });

  const validated = validateSmartRepliesPayload(extractJsonObject(completion.text));
  if (!validated.valid) {
    const err = new Error(`Smart replies validation failed: ${validated.error}`);
    err.statusCode = 502;
    throw err;
  }

  return {
    ...validated.data,
    metadata: {
      provider: completion.provider,
      model: completion.model,
      latencyMs: completion.latencyMs || 0,
      contextStats: {
        includedCount: context.includedCount,
        estimatedTokens: context.estimatedTokens
      }
    }
  };
}
