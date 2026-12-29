import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { SUGGESTED_AI_QUESTIONS } from '../data/portfolio';
import {
  AskPreetiApiError,
  checkAskPreetiStatus,
  sendMessageToAskPreeti,
  type ChatMessage,
} from '../lib/askPreetiApi';

const MAX_INPUT_LENGTH = 1000;

function createWelcomeMessage(configured: boolean): ChatMessage {
  return {
    id: 'welcome',
    role: 'assistant',
    content: configured
      ? "Hi! I'm Ask Preeti AI. Ask me anything about Preeti's education at NSUT, technical skills, projects, certifications, or achievements."
      : "Ask Preeti AI is not connected yet. Once GROQ_API_KEY is configured on the server, you'll be able to ask live questions about Preeti's portfolio here.",
    isNotice: !configured,
  };
}

export function AskPreetiChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'ready' | 'offline'>('checking');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage(true)]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    void checkAskPreetiStatus(controller.signal).then((status) => {
      if (controller.signal.aborted) return;
      const ready = status.configured;
      setBackendStatus(ready ? 'ready' : 'offline');
      setMessages((prev) => {
        if (prev.length === 1 && prev[0].id === 'welcome') {
          return [createWelcomeMessage(ready)];
        }
        return prev;
      });
    });

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 160);

    let controller: AbortController | null = null;
    if (backendStatus === 'offline') {
      controller = new AbortController();
      void checkAskPreetiStatus(controller.signal).then((status) => {
        if (controller?.signal.aborted) return;
        if (status.configured) {
          setBackendStatus('ready');
          setMessages((prev) =>
            prev.length === 1 && prev[0].id === 'welcome'
              ? [createWelcomeMessage(true)]
              : prev
          );
        }
      });
    }

    return () => {
      window.clearTimeout(timer);
      controller?.abort();
    };
  }, [messages, open, loading, backendStatus]);

  const closeAndResetChat = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setOpen(false);
    setInput('');
    setLoading(false);
    setMessages([createWelcomeMessage(backendStatus !== 'offline')]);
  }, [backendStatus]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeAndResetChat();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, closeAndResetChat]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const submitQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || loading) return;

    if (question.length > MAX_INPUT_LENGTH) {
      setMessages((prev) => [
        ...prev,
        {
          id: `notice-${Date.now()}`,
          role: 'assistant',
          content: `Please keep your question under ${MAX_INPUT_LENGTH} characters.`,
          isNotice: true,
        },
      ]);
      return;
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question,
    };

    const conversationHistory = [...messages]
      .filter((msg) => !msg.isNotice && msg.id !== 'welcome')
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await sendMessageToAskPreeti(
        question,
        conversationHistory,
        controller.signal
      );

      setBackendStatus('ready');
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: result.reply,
        },
      ]);
    } catch (error) {
      if ((error as Error)?.name === 'AbortError') return;

      if (error instanceof AskPreetiApiError && error.code === 'API_KEY_MISSING') {
        setBackendStatus('offline');
      }

      const fallbackMessage =
        error instanceof AskPreetiApiError
          ? error.message
          : "I couldn't reach the assistant service right now. Please try again in a moment or email Preeti directly.";

      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: fallbackMessage,
          isNotice: true,
        },
      ]);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setLoading(false);
      }
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitQuestion(input);
  };

  const subtitle =
    backendStatus === 'ready'
      ? 'Portfolio Assistant'
      : backendStatus === 'checking'
      ? 'Connecting...'
      : 'Coming soon';

  const hasUserMessages = messages.some((msg) => msg.role === 'user');

  return (
    <div className="no-print fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* Animated Chat Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Ask Preeti AI chat"
          className="ai-panel-in flex h-[460px] w-[min(360px,calc(100vw-2.5rem))] origin-bottom-right flex-col overflow-hidden rounded-2xl bg-[#071120] shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] ring-1 ring-[#1E3148]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#1E3148] bg-[#0A1626] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#10C882]/15 text-[#10C882] ring-1 ring-[#10C882]/30">
                <Sparkles className="h-4 w-4 animate-pulse" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-[14.5px] font-semibold leading-tight text-[#FFFFFF]">
                  Ask Preeti AI
                </h3>
                <p className="text-[12px] text-[#0FB8D4]">{subtitle}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={closeAndResetChat}
              aria-label="Close Ask Preeti AI"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#0F2136] hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#020813]">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`ai-msg-in flex ${
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-[1.55] ${
                    message.role === 'user'
                      ? 'bg-[#10C882] text-[#02140D] font-medium rounded-br-md'
                      : message.isNotice
                      ? 'bg-[#10C882]/10 text-[#CBD5E1] ring-1 ring-[#10C882]/30 rounded-bl-md'
                      : 'bg-[#0A1626] text-[#F1F5F9] ring-1 ring-[#1E3148] rounded-bl-md'
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {loading && (
              <div
                className="ai-msg-in flex justify-start"
                aria-live="polite"
                aria-label="Ask Preeti AI is typing"
              >
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-[#0A1626] px-4 py-3 ring-1 ring-[#1E3148]">
                  <span
                    className="ai-dot h-1.5 w-1.5 rounded-full bg-[#10C882]"
                    style={{ animationDelay: '0ms' }}
                  />
                  <span
                    className="ai-dot h-1.5 w-1.5 rounded-full bg-[#10C882]"
                    style={{ animationDelay: '150ms' }}
                  />
                  <span
                    className="ai-dot h-1.5 w-1.5 rounded-full bg-[#10C882]"
                    style={{ animationDelay: '300ms' }}
                  />
                </div>
              </div>
            )}

            {/* Suggested Questions */}
            {!hasUserMessages && !loading && (
              <div className="pt-2">
                <p className="mb-2 text-[12px] font-medium text-[#94A3B8]">
                  Suggested questions
                </p>
                <div className="flex flex-col gap-1.5">
                  {SUGGESTED_AI_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void submitQuestion(question)}
                      className="rounded-xl border border-[#1E3148] bg-[#0A1626] px-3 py-2 text-left text-[13px] text-[#CBD5E1] hover:border-[#10C882]/60 hover:bg-[#0F2136] hover:text-[#FFFFFF] transition-all duration-150 hover:translate-x-0.5 cursor-pointer"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#1E3148] bg-[#0A1626] p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={MAX_INPUT_LENGTH}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about skills, projects, or NSUT..."
              aria-label="Message Ask Preeti AI"
              disabled={loading}
              className="flex-1 rounded-xl border border-[#1E3148] bg-[#020813] px-3.5 py-2 text-[13.5px] text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#10C882] focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#10C882] text-[#02140D] hover:bg-[#0EB072] disabled:opacity-45 disabled:hover:bg-[#10C882] transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      {/* Animated Floating Toggle Button */}
      <div className="relative">
        {!open && (
          <span
            aria-hidden="true"
            className="ai-ring pointer-events-none absolute inset-0 rounded-full bg-[#10C882]/40"
          />
        )}
        <button
          type="button"
          onClick={() => (open ? closeAndResetChat() : setOpen(true))}
          aria-expanded={open}
          aria-label={open ? 'Close Ask Preeti AI chat' : 'Open Ask Preeti AI chat'}
          className={`relative inline-flex h-12 items-center gap-2 rounded-full bg-[#10C882] px-4 text-[14px] font-semibold text-[#02140D] shadow-[0_10px_28px_-6px_rgba(16,200,130,0.4)] hover:bg-[#0EB072] transition-all duration-200 cursor-pointer ${
            !open ? 'ai-float' : ''
          }`}
        >
          {open ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <>
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span className="hidden sm:inline whitespace-nowrap">Ask Preeti AI</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
