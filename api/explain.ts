import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI } from '@google/genai';

type ExplainRequest = IncomingMessage & {
  method?: string;
  headers: IncomingMessage['headers'];
  body?: unknown;
};

type ExplainResponse = ServerResponse & {
  status?: (code: number) => ExplainResponse;
  json?: (payload: unknown) => ExplainResponse;
  flushHeaders?: () => void;
};

const FAST_MODEL = 'gemini-3.5-flash-lite';
const MAX_BODY_BYTES = 16 * 1024;
const CACHE_MAX_ENTRIES = 200;
const CACHE_TTL_MS = 30 * 60 * 1000;
const SYSTEM_INSTRUCTION =
  'You are a fast, friendly presentation guide. Explain email security and networking ideas in 2 to 3 short, plain-English sentences a beginner instantly understands. No headings, bullets, or filler.';

// Self-contained bounded LRU + TTL cache so /api/explain.ts deploys cleanly on Vercel
// without cross-directory TypeScript imports.
const responseCache = new Map<string, { value: string; expiresAt: number }>();

let cachedApiKey: string | undefined;
let cachedAiClient: GoogleGenAI | null = null;

function getAiClient(apiKey: string): GoogleGenAI {
  if (!cachedAiClient || cachedApiKey !== apiKey) {
    cachedApiKey = apiKey;
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedAiClient;
}

function buildCacheKey(slideTitle: string, selectedText: string, question: string): string {
  const norm = (value: string) => value.replace(/\s+/g, ' ').trim().toLowerCase();
  return `${norm(slideTitle)}|${norm(selectedText)}|${norm(question)}`;
}

function getCachedValue(key: string): string | undefined {
  const entry = responseCache.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    responseCache.delete(key);
    return undefined;
  }
  responseCache.delete(key);
  responseCache.set(key, entry);
  return entry.value;
}

function setCachedValue(key: string, value: string): void {
  const trimmed = value.trim();
  if (!trimmed) return;
  if (responseCache.has(key)) {
    responseCache.delete(key);
  } else if (responseCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey !== undefined) responseCache.delete(oldestKey);
  }
  responseCache.set(key, { value: trimmed, expiresAt: Date.now() + CACHE_TTL_MS });
}

function sendJson(res: ExplainResponse, statusCode: number, payload: Record<string, unknown>): void {
  if (res.writableEnded) return;
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function initSse(res: ExplainResponse): void {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
}

function mapGeminiError(err: unknown): { status: number; error: string } {
  const status =
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    typeof (err as { status?: unknown }).status === 'number'
      ? (err as { status: number }).status
      : 500;
  const message =
    err instanceof Error ? err.message : 'Unable to generate explanation right now.';

  if (status === 403 || status === 400 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(message)) {
    return {
      status: status === 403 ? 403 : 400,
      error: 'Please check your Gemini API key in Settings > Secrets or Vercel Environment Variables.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
    return {
      status: 429,
      error: 'API quota reached. Please try again shortly or check your API key settings.',
    };
  }
  return {
    status: 500,
    error: 'Could not generate an explanation right now. Please try again.',
  };
}

async function readJsonBody(
  req: ExplainRequest,
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number; error: string }> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        const parsed: unknown = JSON.parse(req.body);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return { ok: true, data: parsed as Record<string, unknown> };
        }
        return { ok: false, status: 400, error: 'Request body must be a JSON object.' };
      } catch {
        return { ok: false, status: 400, error: 'Invalid JSON request body.' };
      }
    }
    if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) {
      return { ok: true, data: req.body as Record<string, unknown> };
    }
    return { ok: false, status: 400, error: 'Request body must be a JSON object.' };
  }

  return await new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    const finish = (
      result: { ok: true; data: Record<string, unknown> } | { ok: false; status: number; error: string },
    ) => {
      if (!settled) {
        settled = true;
        resolve(result);
      }
    };

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        finish({ ok: false, status: 413, error: 'Request payload is too large.' });
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        finish({ ok: true, data: {} });
        return;
      }
      try {
        const parsed: unknown = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          finish({ ok: true, data: parsed as Record<string, unknown> });
        } else {
          finish({ ok: false, status: 400, error: 'Request body must be a JSON object.' });
        }
      } catch {
        finish({ ok: false, status: 400, error: 'Invalid JSON request body.' });
      }
    });

    req.on('error', () => {
      finish({ ok: false, status: 400, error: 'Unable to read request body.' });
    });
  });
}

export default async function handler(req: ExplainRequest, res: ExplainResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  const acceptHeader = req.headers?.accept;
  const wantsStream =
    typeof acceptHeader === 'string' && acceptHeader.includes('text/event-stream');

  let clientClosed = false;
  res.on('close', () => {
    clientClosed = true;
  });

  const sendSse = (payload: Record<string, unknown>) => {
    if (!clientClosed && !res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  try {
    const bodyResult = await readJsonBody(req);
    if (!bodyResult.ok) {
      sendJson(res, bodyResult.status, { error: bodyResult.error });
      return;
    }

    const body = bodyResult.data;
    const rawSlideTitle = typeof body.slideTitle === 'string' ? body.slideTitle.trim() : '';
    const rawSelectedText = typeof body.selectedText === 'string' ? body.selectedText.trim() : '';
    const rawQuestion = typeof body.question === 'string' ? body.question.trim() : '';

    if (!rawSelectedText && !rawQuestion && !rawSlideTitle) {
      sendJson(res, 400, { error: 'Please select an item or ask a question to explain.' });
      return;
    }

    const slideTitle = rawSlideTitle.slice(0, 120) || 'Email Spam & Phishing Detection';
    const selectedText = rawSelectedText.slice(0, 500);
    const question = rawQuestion.slice(0, 300);

    const cacheKey = buildCacheKey(slideTitle, selectedText, question);
    const cached = getCachedValue(cacheKey);
    if (cached) {
      if (wantsStream) {
        initSse(res);
        sendSse({ delta: cached, cached: true });
        sendSse({ done: true, cached: true });
        res.end();
      } else {
        sendJson(res, 200, { explanation: cached, cached: true });
      }
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      sendJson(res, 503, {
        error: 'GEMINI_API_KEY is not configured. Add it in Vercel Environment Variables or Settings > Secrets.',
      });
      return;
    }

    const ai = getAiClient(apiKey);
    const promptParts = [`Slide: "${slideTitle}" (email spam & phishing security deck).`];
    if (selectedText) {
      promptParts.push(`Clicked: "${selectedText}".`);
    }
    promptParts.push(
      question ? `Question: "${question}".` : 'Explain this briefly in everyday words.',
    );

    if (wantsStream) {
      initSse(res);

      const stream = await ai.interactions.create({
        model: FAST_MODEL,
        input: promptParts.join('\n'),
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'minimal',
        },
        stream: true,
        store: false,
      });

      let fullText = '';
      for await (const event of stream) {
        if (clientClosed) break;
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          fullText += event.delta.text;
          sendSse({ delta: event.delta.text });
        }
      }

      if (!clientClosed) {
        const trimmed = fullText.trim();
        if (!trimmed) {
          sendSse({ error: 'The AI did not return an explanation. Please try again.' });
        } else {
          setCachedValue(cacheKey, trimmed);
          sendSse({ done: true });
        }
        res.end();
      }
      return;
    }

    const interaction = await ai.interactions.create({
      model: FAST_MODEL,
      input: promptParts.join('\n'),
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: {
        thinking_level: 'minimal',
      },
      store: false,
    });

    const explanation = interaction.output_text?.trim();
    if (!explanation) {
      sendJson(res, 502, { error: 'The AI did not return an explanation. Please try again.' });
      return;
    }

    setCachedValue(cacheKey, explanation);
    sendJson(res, 200, { explanation });
  } catch (err: unknown) {
    const mapped = mapGeminiError(err);
    const rawMessage = err instanceof Error ? err.message : String(err);
    console.error('[/api/explain] error:', mapped.status, rawMessage);

    if (res.headersSent) {
      sendSse({ error: mapped.error });
      if (!res.writableEnded) res.end();
      return;
    }

    sendJson(res, mapped.status, { error: mapped.error });
  }
}
