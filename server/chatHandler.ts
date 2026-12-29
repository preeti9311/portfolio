import {
  GROQ_MODEL,
  GroqChatError,
  generateAskPreetiReply,
  isGroqConfigured,
  type ConversationTurn,
} from './groqChatService.ts';
import { checkChatRateLimit } from './rateLimiter.ts';

export const MAX_REQUEST_BYTES = 32 * 1024;
export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_HISTORY_ITEMS = 16;
export const MAX_HISTORY_ITEM_LENGTH = 1500;

export const API_SECURITY_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

export interface HandlerResult {
  status: number;
  headers: Record<string, string>;
  body: Record<string, unknown>;
}

export type RequestValidationResult =
  | {
      valid: true;
      message: string;
      history: ConversationTurn[];
    }
  | {
      valid: false;
      error: string;
    };

export function extractClientKey(
  forwardedFor: string | null | undefined,
  realIp: string | null | undefined,
  fallbackAddress?: string | null
): string {
  const firstForwarded =
    typeof forwardedFor === 'string' ? forwardedFor.split(',')[0]?.trim() : '';
  const candidate =
    firstForwarded ||
    (typeof realIp === 'string' ? realIp.trim() : '') ||
    (typeof fallbackAddress === 'string' ? fallbackAddress.trim() : '') ||
    'unknown';
  return candidate.slice(0, 128);
}

export function validateAndSanitizeRequest(body: unknown): RequestValidationResult {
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

export function handleChatHealth(): HandlerResult {
  return {
    status: 200,
    headers: { ...API_SECURITY_HEADERS },
    body: {
      ok: true,
      configured: isGroqConfigured(),
      provider: 'groq',
      model: GROQ_MODEL,
    },
  };
}

export async function handleChatPost(body: unknown, clientKey: string): Promise<HandlerResult> {
  const rate = checkChatRateLimit(clientKey);
  if (!rate.allowed) {
    return {
      status: 429,
      headers: {
        ...API_SECURITY_HEADERS,
        'Retry-After': String(rate.retryAfterSeconds),
      },
      body: {
        error: `You're sending messages a little quickly. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
        code: 'RATE_LIMITED',
      },
    };
  }

  const validation = validateAndSanitizeRequest(body);
  if (!validation.valid) {
    return {
      status: 400,
      headers: { ...API_SECURITY_HEADERS },
      body: { error: validation.error, code: 'INVALID_INPUT' },
    };
  }

  try {
    const reply = await generateAskPreetiReply(validation.message, validation.history);
    return {
      status: 200,
      headers: { ...API_SECURITY_HEADERS },
      body: { reply, provider: 'groq', model: GROQ_MODEL },
    };
  } catch (error) {
    if (error instanceof GroqChatError) {
      console.error(`[ask-preeti] GroqChatError (${error.code}, HTTP ${error.status})`);
      return {
        status: error.status,
        headers: { ...API_SECURITY_HEADERS },
        body: { error: error.message, code: error.code },
      };
    }

    const message = error instanceof Error ? error.message : String(error);
    console.error('[ask-preeti] Unexpected /api/chat error:', message);
    return {
      status: 500,
      headers: { ...API_SECURITY_HEADERS },
      body: {
        error: 'Something went wrong while processing your question. Please try again.',
        code: 'INTERNAL_ERROR',
      },
    };
  }
}

export function createJsonResponse(result: HandlerResult): Response {
  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...result.headers,
    },
  });
}

export async function readJsonBodyWithLimit(
  request: Request,
  maxBytes: number = MAX_REQUEST_BYTES
): Promise<
  | { ok: true; data: unknown }
  | { ok: false; status: number; error: string; code: string }
> {
  const declaredLengthHeader = request.headers.get('content-length');
  if (declaredLengthHeader) {
    const declaredLength = Number(declaredLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: 'Request payload is too large.',
        code: 'PAYLOAD_TOO_LARGE',
      };
    }
  }

  let rawText = '';
  try {
    const reader = request.body?.getReader();
    if (!reader) {
      return {
        ok: false,
        status: 400,
        error: 'Invalid JSON payload.',
        code: 'INVALID_JSON',
      };
    }

    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return {
          ok: false,
          status: 413,
          error: 'Request payload is too large.',
          code: 'PAYLOAD_TOO_LARGE',
        };
      }
      chunks.push(value);
    }

    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    rawText = new TextDecoder('utf-8').decode(merged);
  } catch {
    return {
      ok: false,
      status: 400,
      error: 'Unable to read request body.',
      code: 'INVALID_JSON',
    };
  }

  if (!rawText.trim()) {
    return {
      ok: false,
      status: 400,
      error: 'Please send a valid JSON request body.',
      code: 'INVALID_INPUT',
    };
  }

  try {
    return { ok: true, data: JSON.parse(rawText) as unknown };
  } catch {
    return {
      ok: false,
      status: 400,
      error: 'Invalid JSON payload.',
      code: 'INVALID_JSON',
    };
  }
}
