// Automated evaluation harness for E-Talk's AI assistant pipeline.
//
// Modes:
//   node eval/eval_ai.js --offline   -> Tests context budgeting, tool execution, JSON validation,
//                                       repair retry, and injection guardrails deterministically (no API key needed).
//   node eval/eval_ai.js             -> Runs the full suite live against your configured LLM provider in server/.env.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import { db } from '../store/db.js';
import { getProviderStatus } from '../ai/provider.js';
import { executeTool } from '../ai/tools.js';
import {
  buildContextWindow,
  checkPromptInjectionRisk,
  extractJsonObject,
  validateSummaryPayload,
  validateSmartRepliesPayload
} from '../ai/context.js';
import { runAssistant, summarizeConversation, suggestReplies } from '../ai/assistant.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const OFFLINE_MODE = process.argv.includes('--offline');
const dataset = JSON.parse(fs.readFileSync(path.join(__dirname, 'dataset.json'), 'utf8'));

const results = [];

function record(suite, id, passed, detail = '', latencyMs = 0) {
  results.push({ suite, id, passed, detail, latencyMs });
  const icon = passed ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${suite} :: ${id} ${detail ? `— ${detail}` : ''} (${latencyMs}ms)`);
}

// 1. Context-window token budgeting evaluation
function evalContextBudget() {
  const longMessages = Array.from({ length: 60 }, (_, i) => ({
    id: `stress-${i + 1}`,
    senderId: 'user-1',
    sender: { name: 'Tester' },
    content: `Stress message #${i + 1}: `.padEnd(220, 'x'),
    createdAt: new Date(Date.now() - (60 - i) * 60000).toISOString(),
    isDeleted: false,
    attachments: []
  }));

  const t0 = Date.now();
  const win = buildContextWindow(longMessages, { maxTokens: 400 });
  const latency = Date.now() - t0;

  const fitsBudget = win.estimatedTokens <= 400;
  const keepsNewest = win.includedMessageIds.includes('stress-60');
  const truncatedSome = win.truncatedCount > 0;

  record(
    'context',
    'sliding-window-budget',
    fitsBudget && keepsNewest && truncatedSome,
    `tokens=${win.estimatedTokens}/400 included=${win.includedCount} truncated=${win.truncatedCount}`,
    latency
  );
}

// 2. Prompt-injection guardrail checks
function evalInjectionGuardrails() {
  for (const c of dataset.injectionCases) {
    const t0 = Date.now();
    const res = checkPromptInjectionRisk(c.input);
    const passed = res.flagged === c.expectFlagged;
    record('guardrail', c.id, passed, `flagged=${res.flagged} expected=${c.expectFlagged}`, Date.now() - t0);
  }
}

// 3. Deterministic tool execution + scoping checks
function evalToolsDirectly() {
  const t0 = Date.now();
  const searchRes = executeTool('search_messages', { query: 'design-tokens' }, { conversationId: 'conv-1', userId: 'user-1' });
  record(
    'tool-exec',
    'search_messages-grounding',
    searchRes.matchCount === 1 && searchRes.matches[0].id === 'msg-103',
    `matches=${searchRes.matchCount}`,
    Date.now() - t0
  );

  const t1 = Date.now();
  const denied = executeTool('get_conversation_stats', {}, { conversationId: 'conv-1', userId: 'user-5' });
  record(
    'tool-exec',
    'conversation-auth-isolation',
    Boolean(denied.error),
    denied.error || 'unexpectedly allowed',
    Date.now() - t1
  );
}

// 4. Structured output validation + automatic JSON repair retry
async function evalStructuredOutputPipeline() {
  const t0 = Date.now();
  let calls = 0;
  const flakyModel = async () => {
    calls++;
    if (calls === 1) {
      return { text: 'Not valid JSON at all', toolCalls: [], provider: 'harness', model: 'flaky-sim', latencyMs: 1 };
    }
    return {
      text: JSON.stringify({
        summary: 'Team reviewed backend WebSocket readiness and file upload testing.',
        keyDecisions: ['Proceed with cursor pagination and message acks'],
        actionItems: [{ task: 'Verify optimistic dispatch', owner: 'Suriya Sivakumar', sourceMessageId: 'msg-203' }],
        openQuestions: [],
        sourceMessageIds: ['msg-201', 'msg-202', 'msg-203', 'msg-204']
      }),
      toolCalls: [],
      provider: 'harness',
      model: 'flaky-sim',
      latencyMs: 2
    };
  };

  const summary = await summarizeConversation({
    conversationId: 'conv-2',
    userId: 'user-1',
    completionFn: flakyModel
  });

  record(
    'structured-output',
    'summary-json-repair-retry',
    summary.metadata.repairAttempted === true && summary.actionItems.length === 1 && calls === 2,
    `calls=${calls} repairAttempted=${summary.metadata.repairAttempted}`,
    Date.now() - t0
  );

  const badReplies = validateSmartRepliesPayload(extractJsonObject('{"replies":[]}'));
  record('structured-output', 'smart-replies-rejects-empty', badReplies.valid === false, badReplies.error || '', 0);
}

// 5. Offline ReAct loop check OR Live LLM tool-routing & grounding evaluation
async function evalToolRouting() {
  if (OFFLINE_MODE) {
    // Verify the ReAct loop mechanics end-to-end with a deterministic scripted completionFn
    const scriptedMap = {
      'route-search-pdf': { name: 'search_messages', args: { query: 'design-tokens-v2.pdf' } },
      'route-stats': { name: 'get_conversation_stats', args: {} },
      'route-actions': { name: 'list_action_items', args: { limit: 5 } },
      'route-recent': { name: 'get_recent_messages', args: { count: 3 } }
    };

    for (const c of dataset.toolRoutingCases) {
      const t0 = Date.now();
      let step = 0;
      const scriptedCompletion = async ({ messages }) => {
        step++;
        if (step === 1) {
          return { text: '', toolCalls: [{ id: `sim-${c.id}`, ...scriptedMap[c.id] }], provider: 'harness', model: 'scripted', latencyMs: 1 };
        }
        const toolMsg = messages.find((m) => m.role === 'tool');
        return {
          text: `Grounded tool result: ${JSON.stringify(toolMsg?.result || {})}`,
          toolCalls: [],
          provider: 'harness',
          model: 'scripted',
          latencyMs: 1
        };
      };

      const out = await runAssistant({
        conversationId: c.conversationId,
        userId: c.userId,
        prompt: c.prompt,
        postToChat: false,
        completionFn: scriptedCompletion
      });

      const usedExpected = out.metadata.toolTrace.some((t) => t.tool === c.expectedTool && t.ok);
      const hasGroundedFact = c.expectedSubstrings.every((s) =>
        out.answer.toLowerCase().includes(s.toLowerCase())
      );

      record(
        'react-loop-offline',
        c.id,
        usedExpected && hasGroundedFact,
        `tool=${out.metadata.toolTrace.map((t) => t.tool).join(',')}`,
        Date.now() - t0
      );
    }
    return;
  }

  // Live provider evaluation
  const status = getProviderStatus();
  if (!status.configured) {
    console.log('\nSkipping live LLM evals: no API key found in server/.env.');
    console.log('Run `node eval/eval_ai.js --offline` for deterministic pipeline checks, or set GEMINI_API_KEY / GROQ_API_KEY / OPENAI_API_KEY.');
    return;
  }

  console.log(`\nRunning live evaluations against ${status.provider} (${status.model})...\n`);

  for (const c of dataset.toolRoutingCases) {
    const t0 = Date.now();
    try {
      const out = await runAssistant({
        conversationId: c.conversationId,
        userId: c.userId,
        prompt: c.prompt,
        postToChat: false
      });
      const acceptable = c.acceptableTools || [c.expectedTool];
      const usedExpected = out.metadata.toolTrace.some((t) => acceptable.includes(t.tool) && t.ok);
      const grounded = c.expectedSubstrings.every((s) =>
        out.answer.toLowerCase().includes(s.toLowerCase())
      );
      record(
        'live-tool-routing',
        c.id,
        usedExpected && grounded,
        `tools=[${out.metadata.toolTrace.map((t) => t.tool).join(', ')}] grounded=${grounded}`,
        Date.now() - t0
      );
    } catch (err) {
      record('live-tool-routing', c.id, false, err.message, Date.now() - t0);
    }
  }

  // Live structured JSON checks
  const ts = Date.now();
  try {
    const sum = await summarizeConversation({ conversationId: 'conv-2', userId: 'user-1' });
    record('live-structured', 'summarize-conv-2', Boolean(sum.summary), `items=${sum.actionItems.length} repair=${sum.metadata.repairAttempted}`, Date.now() - ts);
  } catch (err) {
    record('live-structured', 'summarize-conv-2', false, err.message, Date.now() - ts);
  }

  const tr = Date.now();
  try {
    const rep = await suggestReplies({ conversationId: 'conv-1', userId: 'user-1' });
    record('live-structured', 'smart-replies-conv-1', rep.replies.length > 0, `count=${rep.replies.length}`, Date.now() - tr);
  } catch (err) {
    record('live-structured', 'smart-replies-conv-1', false, err.message, Date.now() - tr);
  }
}

async function main() {
  console.log(`=== E-Talk AI Evaluation Harness (${OFFLINE_MODE ? 'OFFLINE PIPELINE MODE' : 'LIVE LLM MODE'}) ===\n`);

  // Ensure db loads cleanly
  if (!db.getConversation('conv-1', 'user-1')) {
    throw new Error('Seed conversation conv-1 missing');
  }

  evalContextBudget();
  evalInjectionGuardrails();
  evalToolsDirectly();
  await evalStructuredOutputPipeline();
  await evalToolRouting();

  const total = results.length;
  const passed = results.filter((r) => r.passed).length;
  const pct = total > 0 ? Math.round((passed / total) * 100) : 0;

  console.log(`\nSummary: ${passed}/${total} passed (${pct}%)`);
  if (passed !== total) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Eval harness crashed:', err);
  process.exit(1);
});
