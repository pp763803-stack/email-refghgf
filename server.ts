import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  BoundedExplainCache,
  buildExplainCacheKey,
} from './src/utils/explainCache.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const explainCache = new BoundedExplainCache(200, 30 * 60 * 1000);

const FAST_MODEL = 'gemini-3.5-flash-lite';
const SYSTEM_INSTRUCTION =
  'You are a fast, friendly presentation guide. Explain email security and networking ideas in 2 to 3 short, plain-English sentences a beginner instantly understands. No headings, bullets, or filler.';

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
      error: 'Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (status === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
    return {
      status: 429,
      error: 'API quota reached. Please try again shortly or check your API key in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    error: 'Could not generate an explanation right now. Please try again.',
  };
}

const app = express();
app.use(express.json({ limit: '16kb' }));

app.post('/api/explain', async (req, res) => {
  const wantsStream = req.headers.accept?.includes('text/event-stream') ?? false;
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
    const rawSlideTitle = typeof req.body?.slideTitle === 'string' ? req.body.slideTitle.trim() : '';
    const rawSelectedText =
      typeof req.body?.selectedText === 'string' ? req.body.selectedText.trim() : '';
    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';

    if (!rawSelectedText && !rawQuestion && !rawSlideTitle) {
      res.status(400).json({ error: 'Please select an item or ask a question to explain.' });
      return;
    }

    const slideTitle = rawSlideTitle.slice(0, 120) || 'Email Spam & Phishing Detection';
    const selectedText = rawSelectedText.slice(0, 500);
    const question = rawQuestion.slice(0, 300);

    const cacheKey = buildExplainCacheKey({ slideTitle, selectedText, question });
    const cached = explainCache.get(cacheKey);
    if (cached) {
      if (wantsStream) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders();
        sendSse({ delta: cached, cached: true });
        sendSse({ done: true, cached: true });
        res.end();
      } else {
        res.json({ explanation: cached, cached: true });
      }
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Please check your key in Settings > Secrets.',
      });
      return;
    }

    const promptParts = [`Slide: "${slideTitle}" (email spam & phishing security deck).`];
    if (selectedText) {
      promptParts.push(`Clicked: "${selectedText}".`);
    }
    promptParts.push(
      question ? `Question: "${question}".` : 'Explain this briefly in everyday words.',
    );

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders();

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
          explainCache.set(cacheKey, trimmed);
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
      res.status(502).json({ error: 'The AI did not return an explanation. Please try again.' });
      return;
    }

    explainCache.set(cacheKey, explanation);
    res.json({ explanation });
  } catch (err: unknown) {
    const mapped = mapGeminiError(err);
    const rawMessage = err instanceof Error ? err.message : String(err);
    console.error('[/api/explain] error:', mapped.status, rawMessage);

    if (res.headersSent) {
      sendSse({ error: mapped.error });
      if (!res.writableEnded) res.end();
      return;
    }

    res.status(mapped.status).json({ error: mapped.error });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const serveDir = fs.existsSync(distDir) ? distDir : __dirname;
    app.use(express.static(serveDir));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(serveDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
