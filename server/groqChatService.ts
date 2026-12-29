import { ASK_PREETI_SYSTEM_INSTRUCTION } from './knowledgeContext.ts';

export interface ConversationTurn {
  role: 'user' | 'assistant';
  content: string;
}

export class GroqChatError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'GroqChatError';
    this.status = status;
    this.code = code;
  }
}

export const GROQ_API_BASE_URL = 'https://api.groq.com/openai/v1';
export const GROQ_MODEL = 'openai/gpt-oss-120b';
const REQUEST_TIMEOUT_MS = 25000;

export function isGroqConfigured(): boolean {
  const key = process.env.GROQ_API_KEY?.trim() ?? '';
  return key.length > 0;
}

interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface GroqChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
  error?: {
    message?: string;
    type?: string;
    code?: string;
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildMessages(message: string, history: ConversationTurn[]): GroqMessage[] {
  return [
    { role: 'system', content: ASK_PREETI_SYSTEM_INSTRUCTION },
    ...history.map((turn) => ({
      role: turn.role,
      content: turn.content,
    })),
    { role: 'user', content: message },
  ];
}

export async function generateAskPreetiReply(
  message: string,
  history: ConversationTurn[]
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY?.trim() ?? '';
  if (!apiKey) {
    console.error('[ask-preeti] GROQ_API_KEY is not configured in server environment.');
    throw new GroqChatError(
      'The AI assistant is not configured yet. Please configure GROQ_API_KEY on the server.',
      503,
      'API_KEY_MISSING'
    );
  }

  const endpoint = `${GROQ_API_BASE_URL}/chat/completions`;
  const messages = buildMessages(message, history);
  const maxAttempts = 2;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages,
          temperature: 0.4,
          max_completion_tokens: 1536,
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });

      let payload: GroqChatCompletionResponse | null = null;
      try {
        const json: unknown = await response.json();
        if (json && typeof json === 'object') {
          payload = json as GroqChatCompletionResponse;
        }
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const detail = payload?.error?.message ?? `HTTP ${response.status}`;

        if (response.status === 429) {
          console.error('[ask-preeti] Groq API rate limit reached:', detail);
          throw new GroqChatError(
            'The AI assistant has reached its temporary request limit. Please wait a moment and try again.',
            429,
            'UPSTREAM_RATE_LIMITED'
          );
        }

        if (response.status === 401 || response.status === 403) {
          console.error('[ask-preeti] Groq API authorization error:', response.status, detail);
          throw new GroqChatError(
            'The AI service could not verify GROQ_API_KEY on the server. Please check your environment configuration.',
            502,
            'API_KEY_INVALID'
          );
        }

        if (response.status === 400 || response.status === 404) {
          console.error('[ask-preeti] Groq API request/model error:', response.status, detail);
          throw new GroqChatError(
            'The AI service returned a request error. Please try again in a moment.',
            502,
            'UPSTREAM_REQUEST_ERROR'
          );
        }

        if (attempt < maxAttempts && response.status >= 500) {
          await sleep(350 * attempt);
          continue;
        }

        console.error('[ask-preeti] Groq API upstream error:', response.status, detail);
        throw new GroqChatError(
          'I am having trouble connecting to the AI service right now. Please try again shortly or email Preeti directly.',
          502,
          'UPSTREAM_ERROR'
        );
      }

      const firstChoice = payload?.choices?.[0] as
        | { message?: { content?: string | null }; finish_reason?: string | null }
        | undefined;
      const reply = firstChoice?.message?.content?.trim();
      if (!reply) {
        console.error(
          '[ask-preeti] Groq API returned empty content. finish_reason:',
          firstChoice?.finish_reason ?? 'unknown'
        );
        throw new GroqChatError(
          'I did not receive a readable response just now. Please try rephrasing your question.',
          502,
          'EMPTY_MODEL_OUTPUT'
        );
      }

      return reply;
    } catch (error) {
      if (error instanceof GroqChatError) {
        throw error;
      }

      const errName = error instanceof Error ? error.name : '';
      const rawMessage = error instanceof Error ? error.message : String(error);

      if (errName === 'TimeoutError' || errName === 'AbortError') {
        if (attempt < maxAttempts) {
          await sleep(300);
          continue;
        }
        console.error('[ask-preeti] Groq API request timed out.');
        throw new GroqChatError(
          'The AI assistant took too long to respond. Please try again.',
          504,
          'UPSTREAM_TIMEOUT'
        );
      }

      if (attempt < maxAttempts) {
        await sleep(350 * attempt);
        continue;
      }

      console.error('[ask-preeti] Groq API call failed:', rawMessage);
      throw new GroqChatError(
        'I am having trouble connecting to the AI service right now. Please try again shortly or email Preeti directly.',
        502,
        'UPSTREAM_ERROR'
      );
    }
  }

  throw new GroqChatError(
    'Unable to generate a response right now. Please try again in a moment.',
    502,
    'UPSTREAM_ERROR'
  );
}
