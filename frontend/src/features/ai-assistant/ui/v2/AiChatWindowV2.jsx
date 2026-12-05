import { useEffect } from 'react';
import { Bot, X } from 'lucide-react';

import ChatInputV2 from './ChatInputV2.jsx';
import ChatMessagesV2 from './ChatMessagesV2.jsx';

const AiChatWindowV2 = ({ copy, chat, launcher, orderBridge }) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        launcher.close?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [launcher]);

  return (
    <div
      className="fixed inset-0 z-[55] flex items-end justify-center bg-[#17482A]/55 backdrop-blur-[8px] ai-chat-fade-in"
      onClick={launcher.handleBackdropClick}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.title}
        className={`qros-menu-v2 flex h-[max(560px,calc(100dvh-172px))] max-h-[calc(100dvh-48px)] w-full max-w-[430px] md:max-w-[390px] flex-col overflow-hidden rounded-t-[24px] border-t border-[#C3D62F] bg-[#FBF5E6] shadow-[0_-12px_40px_rgba(23,72,42,0.28)] dark:bg-[#0D2416] ${
          launcher.isAnimating ? 'ai-chat-slide-up' : 'ai-chat-slide-down'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header: dark green ~73px, 40x40 robot icon bo 14 viền trắng, title 15px, ONLINE 11px, close × */}
        <div className="flex h-[73px] shrink-0 items-center justify-between gap-3 bg-[#17482A] px-[16px]">
          <div className="flex min-w-0 items-center gap-[12px]">
            <div className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-[14px] border border-white/55 bg-white/10 text-white">
              <Bot size={20} strokeWidth={2} />
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-bold leading-[1.2] text-white">
                {copy.title}
              </h3>
              <div className="mt-[3px] flex items-center gap-[6px]">
                <span className="h-[7px] w-[7px] rounded-full bg-[#C3D62F]" aria-hidden="true" />
                <span className="text-[11px] font-bold uppercase leading-none tracking-[0.06em] text-white/85">
                  {copy.online}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={launcher.close}
            aria-label={copy.closeLabel}
            className="flex h-[44px] w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/55 bg-white/10 text-white transition-transform active:scale-95"
          >
            <X size={19} strokeWidth={2.2} />
          </button>
        </div>

        <ChatMessagesV2
          messages={chat.messages}
          isLoading={chat.isLoading}
          copy={copy}
          suggestions={copy.suggestions}
          onSuggestion={chat.sendMessage}
          orderBridge={orderBridge}
          onCloseChat={launcher.close}
          messagesEndRef={chat.messagesEndRef}
        />

        <ChatInputV2
          copy={copy}
          input={chat.input}
          isLoading={chat.isLoading}
          inputRef={chat.inputRef}
          onInputChange={chat.setInput}
          onKeyDown={chat.handleKeyDown}
          onSend={chat.handleSend}
        />
      </div>
    </div>
  );
};

export default AiChatWindowV2;
