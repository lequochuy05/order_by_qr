import { Loader2, Send } from 'lucide-react';

const ChatInput = ({ copy, input, isLoading, inputRef, onInputChange, onKeyDown, onSend }) => (
  <div
    className="shrink-0 border-t border-[var(--qros-line)] bg-[var(--qros-cream)] px-[16px] pt-[12px] dark:border-[var(--qros-line)] dark:bg-[var(--qros-cream)]"
    style={{ paddingBottom: 'calc(14px + var(--safe-area-inset-bottom))' }}
  >
    <div className="flex h-[48px] items-center gap-[8px] rounded-full border-[3px] border-[var(--qros-forest)] bg-[#EEF3DC] pl-[16px] pr-[4px] dark:border-[var(--qros-lime)] dark:bg-[var(--qros-white)]">
      <input
        ref={inputRef}
        id="ai-chat-input"
        type="text"
        value={input}
        onChange={(event) => onInputChange(event.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => {
          window.setTimeout(() => {
            inputRef.current?.scrollIntoView({ block: 'nearest' });
          }, 180);
        }}
        placeholder={copy.placeholder}
        disabled={isLoading}
        className="min-w-0 flex-1 bg-transparent text-[13px] font-medium text-[var(--qros-ink)] outline-none placeholder:text-[var(--qros-muted)] dark:text-[var(--qros-ink)] dark:placeholder:text-[var(--qros-muted)]"
        maxLength={300}
      />

      <button
        id="ai-chat-send"
        type="button"
        onClick={onSend}
        disabled={!input.trim() || isLoading}
        aria-label={copy.sendLabel}
        className="relative flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--qros-orange)] text-white transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-80 before:absolute before:-inset-[5px] before:content-['']"
      >
        {isLoading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
      </button>
    </div>
  </div>
);

export default ChatInput;
