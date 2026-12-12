import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Loader2,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  UserRound,
} from 'lucide-react';

import { aiStaffService } from '@entities/ai';
import { translations, useTranslation } from '@shared/lib/i18n';

const isStaffWelcomeMessage = (content) =>
  Object.values(translations).some((locale) => locale?.kitchen?.staffAiWelcome === content);

const AiStaffPanel = () => {
  const { copy } = useTranslation('kitchen');
  const welcomeMessage = copy.staffAiWelcome;
  const errorReply = copy.staffAiError;
  const suggestions = useMemo(
    () => [copy.staffAiSuggestion1, copy.staffAiSuggestion2, copy.staffAiSuggestion3],
    [copy.staffAiSuggestion1, copy.staffAiSuggestion2, copy.staffAiSuggestion3],
  );

  const [messages, setMessages] = useState([{ role: 'assistant', content: welcomeMessage }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setMessages((current) => {
        if (
          current.length === 1 &&
          current[0]?.role === 'assistant' &&
          isStaffWelcomeMessage(current[0].content) &&
          current[0].content !== welcomeMessage
        ) {
          return [{ role: 'assistant', content: welcomeMessage }];
        }
        return current;
      });
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [welcomeMessage]);

  const history = useMemo(
    () =>
      messages
        .filter((message) => !isStaffWelcomeMessage(message.content))
        .slice(-10)
        .map((message) => ({
          role: message.role === 'assistant' ? 'model' : 'user',
          content: (message.content || '').slice(0, 2000),
        })),
    [messages],
  );

  const resetChat = useCallback(() => {
    setMessages([{ role: 'assistant', content: welcomeMessage }]);
    setInput('');
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, [welcomeMessage]);

  const sendMessage = useCallback(
    async (messageText) => {
      const trimmed = messageText.trim();
      if (!trimmed || isLoading) return;

      setMessages((current) => [...current, { role: 'user', content: trimmed }]);
      setInput('');
      setIsLoading(true);

      try {
        const response = await aiStaffService.query(trimmed, history);
        setMessages((current) => [
          ...current,
          { role: 'assistant', content: response?.reply || errorReply },
        ]);
      } catch (error) {
        console.error('Failed to query staff AI:', error);
        setMessages((current) => [...current, { role: 'assistant', content: errorReply }]);
      } finally {
        setIsLoading(false);
      }
    },
    [errorReply, history, isLoading],
  );

  const handleSend = useCallback(() => sendMessage(input), [input, sendMessage]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  return (
    <section className="qros-admin-tray overflow-hidden !p-0">
      <div className="flex flex-col gap-3 border-b border-[var(--qros-line)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs">
            <Sparkles size={20} />
          </span>
          <div className="min-w-0">
            <h2 className="[font-family:var(--qros-font-head)] text-xl uppercase tracking-[0.02em] text-[var(--qros-forest)] dark:text-[var(--qros-lime)]">
              {copy.staffAiTitle}
            </h2>
            <p className="truncate text-xs font-semibold text-[var(--qros-muted)]">
              {copy.staffAiSubtitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={resetChat}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[var(--qros-line)] bg-[var(--qros-cream)]/70 px-4 text-xs font-extrabold text-[var(--qros-forest)] transition hover:border-[var(--qros-forest)]/40 hover:bg-[var(--qros-cream)] active:scale-95 dark:text-[var(--qros-lime)]"
          title={copy.staffAiResetTitle}
        >
          <RotateCcw size={15} />
          {copy.staffAiReset}
        </button>
      </div>

      <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)]">
        <div className="flex h-[360px] min-h-0 flex-col">
          <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto px-5 py-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex gap-2.5 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'assistant' && (
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs">
                    <Bot size={14} />
                  </span>
                )}
                <p
                  className={`max-w-[82%] whitespace-pre-wrap break-words rounded-[20px] px-4 py-2.5 text-xs font-medium leading-relaxed ${
                    message.role === 'user'
                      ? 'rounded-br-md bg-[var(--qros-forest)] text-white shadow-xs'
                      : 'rounded-bl-md border border-[var(--qros-line)] bg-[var(--qros-cream)]/85 text-[var(--qros-ink)]'
                  }`}
                >
                  {message.content}
                </p>
                {message.role === 'user' && (
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--qros-orange)]/15 text-[var(--qros-orange)] shadow-xs">
                    <UserRound size={14} />
                  </span>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--qros-forest)] text-[var(--qros-lime)] shadow-xs">
                  <Bot size={14} />
                </span>
                <div className="inline-flex items-center gap-2 rounded-[20px] rounded-bl-md border border-[var(--qros-line)] bg-[var(--qros-cream)]/85 px-4 py-2.5 text-xs font-semibold text-[var(--qros-muted)]">
                  <Loader2 size={15} className="animate-spin text-[var(--qros-orange)]" />
                  {copy.staffAiLoading}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-[var(--qros-line)] p-3.5">
            <div className="flex items-end gap-2 rounded-[22px] border border-[var(--qros-line)] bg-[var(--qros-cream)]/60 p-2 transition-all focus-within:border-[var(--qros-forest)] focus-within:bg-[var(--qros-white)] focus-within:ring-2 focus-within:ring-[var(--qros-lime)]/40">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                maxLength={500}
                rows={2}
                placeholder={copy.staffAiPlaceholder}
                className="min-h-10 flex-1 resize-none bg-transparent px-2.5 py-2 text-xs font-semibold text-[var(--qros-ink)] outline-none placeholder:text-[var(--qros-muted)]/75 disabled:cursor-wait"
              />
              <button
                type="button"
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--qros-orange)] text-white shadow-[0_6px_14px_rgba(196,71,26,0.28)] transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:bg-[var(--qros-line)] disabled:text-[var(--qros-muted)] disabled:shadow-none"
                aria-label={copy.staffAiSendAria}
              >
                {isLoading ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
              </button>
            </div>
          </div>
        </div>

        <aside className="border-t border-[var(--qros-line)] bg-[var(--qros-cream)]/55 p-4 lg:border-l lg:border-t-0">
          <div className="mb-3 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[var(--qros-muted)]">
            <MessageSquareText size={15} className="text-[var(--qros-orange)]" />
            {copy.staffAiQuickPrompts}
          </div>
          <div className="flex flex-col gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => sendMessage(suggestion)}
                disabled={isLoading}
                className="min-h-11 rounded-[16px] border border-[var(--qros-line)] bg-[var(--qros-white)] px-3.5 py-2.5 text-left text-xs font-bold text-[var(--qros-ink)] shadow-xs transition-all hover:border-[var(--qros-orange)]/45 hover:bg-[var(--qros-cream)] hover:text-[var(--qros-orange)] active:scale-[0.98] disabled:cursor-wait disabled:opacity-60"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
};

export default AiStaffPanel;
