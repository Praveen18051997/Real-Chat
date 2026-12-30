import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Wrench,
  FileText,
  MessageSquareText,
  AlertTriangle,
  CheckCircle2,
  CornerDownLeft,
  Cpu
} from 'lucide-react';

const QUICK_PROMPTS = [
  'Summarize key decisions and next steps',
  'List all action items with owners',
  'How many messages, files, and participants are here?',
  'Find any shared PDF or design files'
];

export const AIAssistantDrawer = ({ conversation, onClose, onInsertReply, onAiMessagePosted }) => {
  const [activeTab, setActiveTab] = useState('ask');
  const [status, setStatus] = useState(null);

  // Ask tab state
  const [prompt, setPrompt] = useState('');
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState(null);
  const [lastAnswer, setLastAnswer] = useState(null);
  const [postToChat, setPostToChat] = useState(true);

  // Summary tab state
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [summaryError, setSummaryError] = useState(null);
  const [summaryData, setSummaryData] = useState(null);

  // Replies tab state
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [repliesError, setRepliesError] = useState(null);
  const [repliesData, setRepliesData] = useState(null);

  useEffect(() => {
    let mounted = true;
    axios
      .get('/api/ai/status')
      .then((res) => {
        if (mounted) setStatus(res.data);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // Reset per-conversation cached outputs when switching chats
  useEffect(() => {
    setLastAnswer(null);
    setAskError(null);
    setSummaryData(null);
    setSummaryError(null);
    setRepliesData(null);
    setRepliesError(null);
  }, [conversation?.id]);

  if (!conversation) return null;

  const handleAsk = async (overridePrompt) => {
    const query = (overridePrompt ?? prompt).trim();
    if (!query || asking) return;
    setAsking(true);
    setAskError(null);
    try {
      const res = await axios.post('/api/ai/ask', {
        conversationId: conversation.id,
        prompt: query,
        postToChat
      });
      setLastAnswer(res.data);
      setPrompt('');
      if (res.data?.message && onAiMessagePosted) {
        onAiMessagePosted(res.data.message);
      }
    } catch (err) {
      setAskError(err.response?.data?.error || err.message);
    } finally {
      setAsking(false);
    }
  };

  const handleSummarize = async () => {
    if (loadingSummary) return;
    setLoadingSummary(true);
    setSummaryError(null);
    try {
      const res = await axios.post('/api/ai/summarize', {
        conversationId: conversation.id
      });
      setSummaryData(res.data);
    } catch (err) {
      setSummaryError(err.response?.data?.error || err.message);
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleSuggestReplies = async () => {
    if (loadingReplies) return;
    setLoadingReplies(true);
    setRepliesError(null);
    try {
      const res = await axios.post('/api/ai/suggest-replies', {
        conversationId: conversation.id
      });
      setRepliesData(res.data);
    } catch (err) {
      setRepliesError(err.response?.data?.error || err.message);
    } finally {
      setLoadingReplies(false);
    }
  };

  const tabs = [
    { id: 'ask', label: 'Ask AI', icon: Sparkles },
    { id: 'summary', label: 'Summary', icon: FileText },
    { id: 'replies', label: 'Replies', icon: MessageSquareText }
  ];

  return (
    <aside className="w-full xl:w-80 2xl:w-96 h-full bg-white dark:bg-[#0C1824] rounded-2xl border border-[#E2EDF3] dark:border-[#1B324B] shadow-bento flex flex-col overflow-hidden flex-shrink-0 animate-slide-up transition-all">
      {/* Header */}
      <div className="p-3.5 border-b border-[#E2EDF3] dark:border-[#1B324B] flex items-center justify-between bg-gradient-to-r from-teal-50/70 to-cyan-50/40 dark:from-[#0F2438] dark:to-[#0C1824]">
        <div className="flex items-center space-x-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-teal-500/15 text-teal-600 dark:text-teal-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#0F2438] dark:text-[#F1F7FB]">
              E-Talk AI Assistant
            </h3>
            <p className="text-[10px] text-slate-500 dark:text-[#7E9DB8] truncate flex items-center space-x-1">
              <Cpu className="w-3 h-3" />
              <span>
                {status?.configured
                  ? `${status.provider} · ${status.model}`
                  : 'Provider key not configured'}
              </span>
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-[#0F2438] dark:hover:text-[#F1F7FB] hover:bg-white/70 dark:hover:bg-[#1A2E44] transition cursor-pointer"
          title="Close AI Assistant"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Config notice when no API key is set */}
      {status && !status.configured && (
        <div className="mx-3 mt-3 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-[11px] text-amber-800 dark:text-amber-300 flex items-start space-x-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">API key required for live LLM calls</p>
            <p className="opacity-90 mt-0.5">
              Add <code className="font-mono font-semibold">GEMINI_API_KEY</code>,{' '}
              <code className="font-mono font-semibold">GROQ_API_KEY</code>, or{' '}
              <code className="font-mono font-semibold">OPENAI_API_KEY</code> to{' '}
              <code className="font-mono">server/.env</code>.
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 p-2 m-3 mb-0 rounded-xl bg-[#F4F8FB] dark:bg-[#0F1D2C] border border-[#E2EDF3] dark:border-[#1B324B]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center space-x-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                active
                  ? 'bg-white dark:bg-[#142436] text-teal-600 dark:text-teal-400 shadow-xs'
                  : 'text-slate-500 dark:text-[#7E9DB8] hover:text-[#0F2438] dark:hover:text-[#F1F7FB]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {activeTab === 'ask' && (
          <>
            <p className="text-[11px] text-slate-500 dark:text-[#7E9DB8] leading-relaxed">
              Ask questions about <span className="font-semibold text-[#0F2438] dark:text-slate-200">{conversation.name}</span>.
              Uses a bounded ReAct loop with tool calling (search, stats, recent messages, action items). You can also type{' '}
              <code className="px-1 py-0.5 rounded bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 font-mono text-[10px]">
                @ai ...
              </code>{' '}
              in the chat input.
            </p>

            {/* Quick prompt chips */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={asking}
                  onClick={() => handleAsk(q)}
                  className="text-left text-[11px] px-2.5 py-1.5 rounded-xl bg-[#F4F8FB] dark:bg-[#142436] border border-[#E2EDF3] dark:border-[#1B324B] text-slate-700 dark:text-slate-200 hover:border-teal-500 hover:text-teal-600 dark:hover:text-teal-400 transition cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Post toggle */}
            <label className="flex items-center space-x-2 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={postToChat}
                onChange={(e) => setPostToChat(e.target.checked)}
                className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              <span>Post AI reply directly into conversation thread</span>
            </label>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAsk();
              }}
              className="flex items-end space-x-1.5"
            >
              <textarea
                rows={2}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAsk();
                  }
                }}
                placeholder="Ask about this chat..."
                className="flex-1 rounded-xl bg-[#F4F8FB] dark:bg-[#142436] border border-[#E2EDF3] dark:border-[#1B324B] px-3 py-2 text-xs text-[#0F2438] dark:text-[#F1F7FB] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40 resize-none"
              />
              <button
                type="submit"
                disabled={asking || !prompt.trim()}
                className="p-2.5 rounded-xl nordic-gradient-btn text-white disabled:opacity-40 transition cursor-pointer flex-shrink-0"
                title="Ask E-Talk AI"
              >
                {asking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>

            {askError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-[11px] text-rose-700 dark:text-rose-300">
                {askError}
              </div>
            )}

            {lastAnswer && (
              <div className="p-3 rounded-xl bg-[#F4F8FB] dark:bg-[#142436] border border-teal-200/80 dark:border-teal-900/50 space-y-2 text-xs">
                <div className="flex items-center justify-between text-[10px] font-bold text-teal-600 dark:text-teal-400">
                  <span className="flex items-center space-x-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Grounded Response</span>
                  </span>
                  {lastAnswer.metadata?.latencyMs != null && (
                    <span className="text-slate-400 font-mono">{lastAnswer.metadata.latencyMs}ms</span>
                  )}
                </div>
                <p className="text-slate-800 dark:text-slate-100 whitespace-pre-wrap leading-relaxed">
                  {lastAnswer.answer}
                </p>
                {lastAnswer.metadata?.toolTrace?.length > 0 && (
                  <div className="pt-2 border-t border-slate-200/70 dark:border-[#1B324B] flex flex-wrap gap-1">
                    {lastAnswer.metadata.toolTrace.map((t, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-300 text-[10px] font-mono"
                      >
                        <Wrench className="w-2.5 h-2.5" />
                        <span>{t.tool}</span>
                      </span>
                    ))}
                  </div>
                )}
                {lastAnswer.metadata?.contextStats && (
                  <p className="text-[10px] text-slate-400 font-mono">
                    context: {lastAnswer.metadata.contextStats.includedCount}/{lastAnswer.metadata.contextStats.totalAvailable} msgs (~{lastAnswer.metadata.contextStats.estimatedTokens} tokens)
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {activeTab === 'summary' && (
          <>
            <button
              type="button"
              onClick={handleSummarize}
              disabled={loadingSummary}
              className="w-full py-2.5 px-3 rounded-xl nordic-gradient-btn text-white text-xs font-bold flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer transition"
            >
              {loadingSummary ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
              <span>{loadingSummary ? 'Summarizing thread…' : 'Generate Structured Summary'}</span>
            </button>

            {summaryError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-[11px] text-rose-700 dark:text-rose-300">
                {summaryError}
              </div>
            )}

            {summaryData && (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#F4F8FB] dark:bg-[#142436] border border-[#E2EDF3] dark:border-[#1B324B]">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 mb-1">
                    Overview
                  </p>
                  <p className="text-slate-800 dark:text-slate-100 leading-relaxed">
                    {summaryData.summary}
                  </p>
                </div>

                {summaryData.keyDecisions?.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#F4F8FB] dark:bg-[#142436] border border-[#E2EDF3] dark:border-[#1B324B]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#7E9DB8] mb-1.5">
                      Key Decisions
                    </p>
                    <ul className="space-y-1">
                      {summaryData.keyDecisions.map((d, i) => (
                        <li key={i} className="flex items-start space-x-1.5 text-slate-700 dark:text-slate-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {summaryData.actionItems?.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#F4F8FB] dark:bg-[#142436] border border-[#E2EDF3] dark:border-[#1B324B]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#7E9DB8] mb-1.5">
                      Action Items
                    </p>
                    <div className="space-y-2">
                      {summaryData.actionItems.map((item, i) => (
                        <div key={i} className="text-[11px] border-l-2 border-teal-500 pl-2">
                          <p className="font-semibold text-slate-800 dark:text-slate-100">{item.task}</p>
                          <p className="text-slate-500 dark:text-[#7E9DB8]">
                            Owner: {item.owner}
                            {item.sourceMessageId ? ` · [${item.sourceMessageId}]` : ''}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {summaryData.openQuestions?.length > 0 && (
                  <div className="p-3 rounded-xl bg-[#F4F8FB] dark:bg-[#142436] border border-[#E2EDF3] dark:border-[#1B324B]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#7E9DB8] mb-1.5">
                      Open Questions
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-200">
                      {summaryData.openQuestions.map((q, i) => (
                        <li key={i}>{q}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {summaryData.metadata?.contextStats && (
                  <p className="text-[10px] text-slate-400 font-mono text-center">
                    {summaryData.metadata.contextStats.includedCount} msgs · ~{summaryData.metadata.contextStats.estimatedTokens}/{summaryData.metadata.contextStats.tokenBudget} tokens · {summaryData.metadata.latencyMs}ms
                  </p>
                )}
              </div>
            )}
          </>
        )}

        {activeTab === 'replies' && (
          <>
            <button
              type="button"
              onClick={handleSuggestReplies}
              disabled={loadingReplies}
              className="w-full py-2.5 px-3 rounded-xl nordic-gradient-btn text-white text-xs font-bold flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer transition"
            >
              {loadingReplies ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MessageSquareText className="w-4 h-4" />
              )}
              <span>{loadingReplies ? 'Drafting replies…' : 'Suggest 3 Smart Replies'}</span>
            </button>

            {repliesError && (
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-[11px] text-rose-700 dark:text-rose-300">
                {repliesError}
              </div>
            )}

            {repliesData?.replies?.length > 0 && (
              <div className="space-y-2">
                {repliesData.replies.map((r, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => onInsertReply && onInsertReply(r.text)}
                    className="w-full text-left p-3 rounded-xl bg-[#F4F8FB] dark:bg-[#142436] border border-[#E2EDF3] dark:border-[#1B324B] hover:border-teal-500 transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                        {r.tone}
                      </span>
                      <span className="inline-flex items-center space-x-1 text-[10px] text-slate-400 group-hover:text-teal-500">
                        <CornerDownLeft className="w-3 h-3" />
                        <span>Insert</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed">
                      {r.text}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
};
