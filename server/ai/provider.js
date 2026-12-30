// Multi-provider LLM client using native fetch (zero extra dependencies).
// Supports Google Gemini, Groq, and OpenAI (plus any OpenAI-compatible endpoint via LLM_BASE_URL).

const DEFAULT_MODELS = {
  gemini: 'gemini-3.5-flash-lite',
  groq: 'llama-3.3-70b-versatile',
  openai: 'gpt-4o-mini'
};

const OPENAI_COMPAT_BASE_URLS = {
  groq: 'https://api.groq.com/openai/v1',
  openai: 'https://api.openai.com/v1'
};

export function resolveProviderConfig() {
  const forced = (process.env.LLM_PROVIDER || '').toLowerCase().trim();

  if (forced === 'gemini' || (!forced && process.env.GEMINI_API_KEY)) {
    const apiKey = process.env.GEMINI_API_KEY;
    return {
      configured: Boolean(apiKey),
      provider: 'gemini',
      model: process.env.LLM_MODEL || DEFAULT_MODELS.gemini,
      apiKey
    };
  }

  if (forced === 'groq' || (!forced && process.env.GROQ_API_KEY)) {
    const apiKey = process.env.GROQ_API_KEY;
    return {
      configured: Boolean(apiKey),
      provider: 'groq',
      model: process.env.LLM_MODEL || DEFAULT_MODELS.groq,
      apiKey,
      baseUrl: process.env.LLM_BASE_URL || OPENAI_COMPAT_BASE_URLS.groq
    };
  }

  if (forced === 'openai' || (!forced && process.env.OPENAI_API_KEY)) {
    const apiKey = process.env.OPENAI_API_KEY;
    return {
      configured: Boolean(apiKey),
      provider: 'openai',
      model: process.env.LLM_MODEL || DEFAULT_MODELS.openai,
      apiKey,
      baseUrl: process.env.LLM_BASE_URL || OPENAI_COMPAT_BASE_URLS.openai
    };
  }

  return {
    configured: false,
    provider: forced || null,
    model: process.env.LLM_MODEL || null,
    apiKey: null
  };
}

export function getProviderStatus() {
  const cfg = resolveProviderConfig();
  return {
    configured: cfg.configured,
    provider: cfg.provider,
    model: cfg.model,
    supportedProviders: ['gemini', 'groq', 'openai'],
    envHint: 'Set GEMINI_API_KEY, GROQ_API_KEY, or OPENAI_API_KEY in server/.env'
  };
}

/**
 * Normalizes a multi-turn conversation with optional tool declarations & tool results
 * into either Gemini REST format or OpenAI-compatible REST format.
 */
function toGeminiContents(messages) {
  const contents = [];

  for (const msg of messages) {
    if (msg.role === 'system') continue;

    if (msg.role === 'user') {
      contents.push({
        role: 'user',
        parts: [{ text: msg.content || '' }]
      });
    } else if (msg.role === 'assistant') {
      if (Array.isArray(msg.rawGeminiParts) && msg.rawGeminiParts.length > 0) {
        contents.push({ role: 'model', parts: msg.rawGeminiParts });
        continue;
      }
      const parts = [];
      if (msg.content) {
        parts.push({ text: msg.content });
      }
      if (Array.isArray(msg.toolCalls)) {
        for (const call of msg.toolCalls) {
          const part = {
            functionCall: {
              name: call.name,
              args: call.args || {}
            }
          };
          if (call.thoughtSignature) {
            part.thoughtSignature = call.thoughtSignature;
          }
          parts.push(part);
        }
      }
      if (parts.length > 0) {
        contents.push({ role: 'model', parts });
      }
    } else if (msg.role === 'tool') {
      const responsePart = {
        functionResponse: {
          name: msg.name,
          response: { result: msg.result }
        }
      };
      // Gemini groups consecutive function responses inside a single user turn
      const prev = contents[contents.length - 1];
      if (prev && prev.role === 'user' && prev.parts.every((p) => p.functionResponse)) {
        prev.parts.push(responsePart);
      } else {
        contents.push({ role: 'user', parts: [responsePart] });
      }
    }
  }

  return contents;
}

function toOpenAIMessages(systemPrompt, messages) {
  const out = [];
  if (systemPrompt) {
    out.push({ role: 'system', content: systemPrompt });
  }

  for (const msg of messages) {
    if (msg.role === 'system') continue;

    if (msg.role === 'user') {
      out.push({ role: 'user', content: msg.content || '' });
    } else if (msg.role === 'assistant') {
      const item = { role: 'assistant', content: msg.content || null };
      if (Array.isArray(msg.toolCalls) && msg.toolCalls.length > 0) {
        item.tool_calls = msg.toolCalls.map((call, idx) => ({
          id: call.id || `call_${idx}_${call.name}`,
          type: 'function',
          function: {
            name: call.name,
            arguments: JSON.stringify(call.args || {})
          }
        }));
      }
      out.push(item);
    } else if (msg.role === 'tool') {
      out.push({
        role: 'tool',
        tool_call_id: msg.toolCallId || `call_0_${msg.name}`,
        name: msg.name,
        content: typeof msg.result === 'string' ? msg.result : JSON.stringify(msg.result)
      });
    }
  }

  return out;
}

function convertSchemaTypesForGemini(schema) {
  if (!schema || typeof schema !== 'object') return schema;
  const copy = { ...schema };
  if (typeof copy.type === 'string') {
    copy.type = copy.type.toUpperCase();
  }
  if (copy.properties && typeof copy.properties === 'object') {
    const props = {};
    for (const [k, v] of Object.entries(copy.properties)) {
      props[k] = convertSchemaTypesForGemini(v);
    }
    copy.properties = props;
  }
  if (copy.items) {
    copy.items = convertSchemaTypesForGemini(copy.items);
  }
  return copy;
}

async function fetchWithRetry(url, options, { retries = 1, retryDelayMs = 800 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (attempt < retries && (res.status === 429 || res.status >= 502)) {
        await new Promise((r) => setTimeout(r, retryDelayMs * (attempt + 1)));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, retryDelayMs * (attempt + 1)));
        continue;
      }
    }
  }
  throw lastErr;
}

async function callGemini({ cfg, systemPrompt, messages, tools, jsonMode, temperature, maxTokens }) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;

  const body = {
    contents: toGeminiContents(messages),
    generationConfig: {
      temperature: temperature ?? 0.2,
      maxOutputTokens: maxTokens ?? 1024
    }
  };

  if (systemPrompt) {
    body.systemInstruction = { parts: [{ text: systemPrompt }] };
  }

  if (jsonMode) {
    body.generationConfig.responseMimeType = 'application/json';
  }

  if (Array.isArray(tools) && tools.length > 0) {
    body.tools = [
      {
        functionDeclarations: tools.map((t) => ({
          name: t.name,
          description: t.description,
          parameters: convertSchemaTypesForGemini(t.parameters)
        }))
      }
    ];
  }

  const res = await fetchWithRetry(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const candidate = data.candidates?.[0];
  const parts = candidate?.content?.parts || [];

  const text = parts
    .filter((p) => typeof p.text === 'string')
    .map((p) => p.text)
    .join('')
    .trim();

  const toolCalls = parts
    .filter((p) => p.functionCall)
    .map((p, idx) => ({
      id: `gemini_call_${Date.now()}_${idx}`,
      name: p.functionCall.name,
      args: p.functionCall.args || {},
      ...(p.thoughtSignature ? { thoughtSignature: p.thoughtSignature } : {})
    }));

  return {
    text,
    toolCalls,
    rawGeminiParts: parts,
    usage: {
      inputTokens: data.usageMetadata?.promptTokenCount ?? null,
      outputTokens: data.usageMetadata?.candidatesTokenCount ?? null,
      totalTokens: data.usageMetadata?.totalTokenCount ?? null
    }
  };
}

async function callOpenAICompatible({ cfg, systemPrompt, messages, tools, jsonMode, temperature, maxTokens }) {
  const endpoint = `${cfg.baseUrl.replace(/\/$/, '')}/chat/completions`;

  const body = {
    model: cfg.model,
    messages: toOpenAIMessages(systemPrompt, messages),
    temperature: temperature ?? 0.2,
    max_tokens: maxTokens ?? 1024
  };

  if (jsonMode) {
    body.response_format = { type: 'json_object' };
  }

  if (Array.isArray(tools) && tools.length > 0) {
    body.tools = tools.map((t) => ({
      type: 'function',
      function: {
        name: t.name,
        description: t.description,
        parameters: t.parameters
      }
    }));
    body.tool_choice = 'auto';
  }

  const res = await fetchWithRetry(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.apiKey}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`${cfg.provider} API error (${res.status}): ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const choice = data.choices?.[0];
  const msg = choice?.message || {};

  const toolCalls = (msg.tool_calls || []).map((tc) => {
    let parsedArgs = {};
    try {
      parsedArgs = tc.function?.arguments ? JSON.parse(tc.function.arguments) : {};
    } catch {
      parsedArgs = {};
    }
    return {
      id: tc.id,
      name: tc.function?.name,
      args: parsedArgs
    };
  });

  return {
    text: (msg.content || '').trim(),
    toolCalls,
    usage: {
      inputTokens: data.usage?.prompt_tokens ?? null,
      outputTokens: data.usage?.completion_tokens ?? null,
      totalTokens: data.usage?.total_tokens ?? null
    }
  };
}

/**
 * Generates a model completion using the active provider.
 * Throws a typed error (code: 'LLM_NOT_CONFIGURED') when no API key is set.
 */
export async function generateCompletion({
  systemPrompt,
  messages,
  tools = [],
  jsonMode = false,
  temperature = 0.2,
  maxTokens = 1024
}) {
  const cfg = resolveProviderConfig();
  if (!cfg.configured) {
    const err = new Error('No LLM API key configured. Set GEMINI_API_KEY, GROQ_API_KEY, or OPENAI_API_KEY in server/.env.');
    err.code = 'LLM_NOT_CONFIGURED';
    err.statusCode = 503;
    throw err;
  }

  const start = Date.now();
  const result =
    cfg.provider === 'gemini'
      ? await callGemini({ cfg, systemPrompt, messages, tools, jsonMode, temperature, maxTokens })
      : await callOpenAICompatible({ cfg, systemPrompt, messages, tools, jsonMode, temperature, maxTokens });

  return {
    ...result,
    provider: cfg.provider,
    model: cfg.model,
    latencyMs: Date.now() - start
  };
}
