import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GROQ_MODEL,
  GroqChatError,
  generateAskPreetiReply,
  isGroqConfigured,
  type ConversationTurn,
} from './server/groqChatService.ts';
import { checkChatRateLimit } from './server/rateLimiter.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_ITEMS = 16;
const MAX_HISTORY_ITEM_LENGTH = 1500;

function getClientKey(req: Request): string {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  return ip.slice(0, 128);
}

function validateAndSanitizeRequest(body: unknown): {
  valid: true;
  message: string;
  history: ConversationTurn[];
} | {
  valid: false;
  error: string;
} {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false, error: 'Please send a valid JSON request body.' };
  }

  const rawMessage = (body as { message?: unknown }).message;
  if (typeof rawMessage !== 'string') {
    return { valid: false, error: 'Please enter a message to ask Preeti AI.' };
  }

  const message = rawMessage.trim();
  if (message.length === 0) {
    return { valid: false, error: 'Your message cannot be empty.' };
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      valid: false,
      error: `Please keep your question under ${MAX_MESSAGE_LENGTH} characters.`,
    };
  }

  const rawHistory = (body as { history?: unknown }).history;
  const history: ConversationTurn[] = [];

  if (Array.isArray(rawHistory)) {
    const recentItems = rawHistory.slice(-MAX_HISTORY_ITEMS);
    for (const item of recentItems) {
      if (!item || typeof item !== 'object') continue;
      const role = (item as { role?: unknown }).role;
      const content = (item as { content?: unknown }).content;
      if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') {
        continue;
      }
      const trimmed = content.trim();
      if (!trimmed) continue;
      history.push({
        role,
        content: trimmed.slice(0, MAX_HISTORY_ITEM_LENGTH),
      });
    }
  }

  return { valid: true, message, history };
}

async function createServer() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  app.get('/api/chat/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      configured: isGroqConfigured(),
      provider: 'groq',
      model: GROQ_MODEL,
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const rate = checkChatRateLimit(getClientKey(req));
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      res.status(429).json({
        error: `You're sending messages a little quickly. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
        code: 'RATE_LIMITED',
      });
      return;
    }

    const validation = validateAndSanitizeRequest(req.body);
    if (!validation.valid) {
      res.status(400).json({ error: validation.error, code: 'INVALID_INPUT' });
      return;
    }

    try {
      const reply = await generateAskPreetiReply(validation.message, validation.history);
      res.json({ reply, provider: 'groq', model: GROQ_MODEL });
    } catch (error) {
      if (error instanceof GroqChatError) {
        res.status(error.status).json({ error: error.message, code: error.code });
        return;
      }

      console.error('Unexpected /api/chat error:', error);
      res.status(500).json({
        error: 'Something went wrong while processing your question. Please try again.',
        code: 'INTERNAL_ERROR',
      });
    }
  });

  // Handle malformed JSON payloads gracefully
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({ error: 'Invalid JSON payload.', code: 'INVALID_JSON' });
      return;
    }
    next(err);
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
