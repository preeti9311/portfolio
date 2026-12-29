export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isNotice?: boolean;
}

export interface AskPreetiResponse {
  reply: string;
  sources?: string[];
  provider?: string;
  model?: string;
}

export interface AskPreetiStatus {
  configured: boolean;
  provider?: string;
  model?: string;
}

export class AskPreetiApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'AskPreetiApiError';
    this.status = status;
    this.code = code;
  }
}

const RAW_BACKEND_URL = (import.meta.env.VITE_AI_BACKEND_URL ?? '').trim();

/**
 * Resolves the optional external FastAPI backend URL.
 *
 * Defaults to the built-in same-origin Express routes (`/api/chat` and
 * `/api/chat/health`) powered securely by Groq (`openai/gpt-oss-120b`).
 *
 * Only routes to an external backend when VITE_AI_BACKEND_URL is a valid
 * non-loopback HTTP(S) URL (e.g. a deployed Python FastAPI + RAG + MCP API).
 * Loopback URLs like `http://localhost:8000` are ignored everywhere because
 * hosted preview and container environments do not expose a user FastAPI server there.
 */
function resolveApiBase(rawUrl: string): string {
  const cleaned = rawUrl.trim().replace(/\/+$/, '');
  if (!cleaned) return '';

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return '';
    }

    const targetHost = parsed.hostname.toLowerCase();
    const isLoopback =
      targetHost === 'localhost' ||
      targetHost === '127.0.0.1' ||
      targetHost === '0.0.0.0' ||
      targetHost === '::1' ||
      targetHost === '[::1]';

    const isAiStudioDevHost =
      targetHost === 'aistudio.google.com' ||
      targetHost === 'ai.studio' ||
      (targetHost.endsWith('.run.app') &&
        (targetHost.startsWith('ais-dev-') || targetHost.startsWith('ais-pre-')));

    if (isLoopback || isAiStudioDevHost) {
      return '';
    }

    return cleaned;
  } catch {
    return '';
  }
}

export const AI_API_BASE = resolveApiBase(RAW_BACKEND_URL);
export const isExternalBackendConfigured = AI_API_BASE.length > 0;

function buildApiUrl(path: string): string {
  return AI_API_BASE ? `${AI_API_BASE}${path}` : path;
}

export async function checkAskPreetiStatus(signal?: AbortSignal): Promise<AskPreetiStatus> {
  try {
    const response = await fetch(buildApiUrl('/api/chat/health'), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal,
    });
    if (!response.ok) {
      return { configured: false };
    }
    const data = (await response.json()) as Partial<AskPreetiStatus>;
    return {
      configured: Boolean(data.configured),
      provider: data.provider,
      model: data.model,
    };
  } catch {
    return { configured: false };
  }
}

export async function sendMessageToAskPreeti(
  message: string,
  history: Pick<ChatMessage, 'role' | 'content'>[],
  signal?: AbortSignal
): Promise<AskPreetiResponse> {
  let response: Response;
  try {
    response = await fetch(buildApiUrl('/api/chat'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ message, history }),
      signal,
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') {
      throw error;
    }
    throw new AskPreetiApiError(
      'Unable to connect to /api/chat. Please make sure the app server is running and refresh the page.',
      0,
      'NETWORK_ERROR'
    );
  }

  interface ChatApiPayload {
    reply?: unknown;
    sources?: unknown;
    provider?: unknown;
    model?: unknown;
    error?: unknown;
    code?: unknown;
  }

  let payload: ChatApiPayload | null = null;
  try {
    const json: unknown = await response.json();
    if (json && typeof json === 'object') {
      payload = json as ChatApiPayload;
    }
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const messageText =
      typeof payload?.error === 'string' && payload.error.trim()
        ? payload.error.trim()
        : response.status === 429
        ? 'Too many requests right now. Please wait a moment and try again.'
        : `The assistant service returned an error (HTTP ${response.status}). Please refresh and try again.`;
    throw new AskPreetiApiError(
      messageText,
      response.status,
      typeof payload?.code === 'string' ? payload.code : undefined
    );
  }

  if (!payload || typeof payload.reply !== 'string' || !payload.reply.trim()) {
    throw new AskPreetiApiError(
      'Received an unexpected response from the assistant. Please try again.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return {
    reply: payload.reply.trim(),
    sources: Array.isArray(payload.sources)
      ? payload.sources.filter((s): s is string => typeof s === 'string')
      : undefined,
    provider: typeof payload.provider === 'string' ? payload.provider : undefined,
    model: typeof payload.model === 'string' ? payload.model : undefined,
  };
}
