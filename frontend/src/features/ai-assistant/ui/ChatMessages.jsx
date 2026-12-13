import { User } from 'lucide-react';

import AiSuggestionList from './AiSuggestionList.jsx';
import qrosLogo from '@shared/assets/qros-logo.png';

const QrosChatAvatar = () => (
  <div className="mt-0.5 flex h-[38px] w-[38px] shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[var(--qros-orange)]">
    <img
      src={qrosLogo}
      alt="QROS"
      className="h-full w-full scale-[1.16] object-contain"
    />
  </div>
);

const ChatMessages = ({
  messages,
  isLoading,
  copy,
  suggestions,
  onSuggestion,
  orderBridge,
  onCloseChat,
  messagesEndRef,
}) => (
  <div
    className="qros-menu-no-scrollbar flex-1 space-y-[16px] overflow-y-auto scroll-smooth bg-[var(--qros-cream)] px-[16px] py-[20px] dark:bg-[var(--qros-cream)]"
    id="ai-chat-messages"
  >
    {messages.map((message, index) => {
      const isAssistant = message.role === 'assistant';
      return (
        <div
          key={`${message.role}-${index}`}
          className={`flex items-start gap-[8px] ${
            isAssistant ? 'justify-start' : 'justify-end'
          } ai-chat-fade-in`}
        >
          {isAssistant && <QrosChatAvatar />}

          <div className={isAssistant ? 'min-w-0 flex-1' : 'max-w-[80%]'}>
            <div
              className={`whitespace-pre-wrap ${
                isAssistant
                  ? 'rounded-[22px] rounded-tl-[8px] bg-white px-[16px] py-[14px] text-[17px] font-normal leading-[21px] text-[var(--qros-ink)] shadow-[0_2px_8px_rgba(23,72,42,0.04)] dark:bg-[var(--qros-white)] dark:text-[var(--qros-ink)]'
                  : 'rounded-[22px] rounded-br-[6px] bg-[var(--qros-forest)] px-[16px] py-[12px] text-[14px] font-medium leading-[1.4] text-white'
              }`}
            >
              {message.content}
            </div>

            {isAssistant && message.suggestions?.length > 0 && (
              <AiSuggestionList
                suggestions={message.suggestions}
                copy={copy}
                orderBridge={orderBridge}
                onCloseChat={onCloseChat}
              />
            )}
          </div>

          {!isAssistant && (
            <div className="mt-0.5 flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[var(--qros-skeleton-bg)] text-[var(--qros-forest)]">
              <User size={16} />
            </div>
          )}
        </div>
      );
    })}

    {isLoading && (
      <div className="flex items-start gap-[8px] ai-chat-fade-in">
        <QrosChatAvatar />
        <div className="rounded-[22px] rounded-tl-[8px] bg-white px-[16px] py-[14px] shadow-[0_2px_8px_rgba(23,72,42,0.04)] dark:bg-[var(--qros-white)]">
          <div className="flex gap-1.5">
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="h-2 w-2 animate-bounce rounded-full bg-[var(--qros-orange)]"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        </div>
      </div>
    )}

    {messages.length <= 1 && !isLoading && (
      <div className="flex flex-col items-start gap-[12px] pl-[46px]">
        {suggestions.map((text, idx) => {
          const isAccent = idx === suggestions.length - 1;
          return (
            <button
              key={text}
              type="button"
              onClick={() => onSuggestion(text)}
              className={`min-h-[44px] cursor-pointer rounded-full border-[1.5px] bg-white px-[18px] py-[10px] text-left text-[13px] font-bold leading-[1.25] transition-transform active:scale-[0.98] dark:bg-[var(--qros-white)] ${
                isAccent
                  ? 'border-[var(--qros-orange)] text-[var(--qros-orange)]'
                  : 'border-[var(--qros-forest)] text-[var(--qros-forest-ink)] dark:border-[var(--qros-lime)]'
              }`}
            >
              {text}
            </button>
          );
        })}
      </div>
    )}

    <div ref={messagesEndRef} />
  </div>
);

export default ChatMessages;
