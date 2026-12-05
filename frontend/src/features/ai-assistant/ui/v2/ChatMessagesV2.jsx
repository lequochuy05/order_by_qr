import { User } from 'lucide-react';

import AiSuggestionListV2 from './AiSuggestionListV2.jsx';
import qrosLogoV2 from './qros-logo-v2.png';

const QrosChatAvatar = () => (
  <div className="mt-0.5 flex h-[38px] w-[38px] shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[#B82817]">
    <img
      src={qrosLogoV2}
      alt="QROS"
      className="h-full w-full scale-[1.16] object-contain"
    />
  </div>
);

const ChatMessagesV2 = ({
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
    className="qros-v2-no-scrollbar flex-1 space-y-[16px] overflow-y-auto scroll-smooth bg-[#FBF5E6] px-[16px] py-[20px] dark:bg-[#0D2416]"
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
                  ? 'rounded-[22px] rounded-tl-[8px] bg-white px-[16px] py-[14px] text-[17px] font-normal leading-[21px] text-[#1C2A1B] shadow-[0_2px_8px_rgba(23,72,42,0.04)] dark:bg-[#143521] dark:text-[#FBF5E6]'
                  : 'rounded-[22px] rounded-br-[6px] bg-[#17482A] px-[16px] py-[12px] text-[14px] font-medium leading-[1.4] text-white'
              }`}
            >
              {message.content}
            </div>

            {isAssistant && message.suggestions?.length > 0 && (
              <AiSuggestionListV2
                suggestions={message.suggestions}
                copy={copy}
                orderBridge={orderBridge}
                onCloseChat={onCloseChat}
              />
            )}
          </div>

          {!isAssistant && (
            <div className="mt-0.5 flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[#E4E3C4] text-[#17482A]">
              <User size={16} />
            </div>
          )}
        </div>
      );
    })}

    {isLoading && (
      <div className="flex items-start gap-[8px] ai-chat-fade-in">
        <QrosChatAvatar />
        <div className="rounded-[22px] rounded-tl-[8px] bg-white px-[16px] py-[14px] shadow-[0_2px_8px_rgba(23,72,42,0.04)] dark:bg-[#143521]">
          <div className="flex gap-1.5">
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="h-2 w-2 animate-bounce rounded-full bg-[#C4471A]"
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
              className={`min-h-[44px] cursor-pointer rounded-full border-[1.5px] bg-white px-[18px] py-[10px] text-left text-[13px] font-bold leading-[1.25] transition-transform active:scale-[0.98] dark:bg-[#143521] ${
                isAccent
                  ? 'border-[#C4471A] text-[#C4471A] dark:border-[#E56A3C] dark:text-[#E56A3C]'
                  : 'border-[#17482A] text-[#17482A] dark:border-[#C3D62F] dark:text-[#C3D62F]'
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

export default ChatMessagesV2;
