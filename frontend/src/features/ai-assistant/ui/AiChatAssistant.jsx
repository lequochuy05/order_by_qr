import '@features/ai-assistant/ui/AiChatAssistant.css';

import { useTranslation } from '@shared/lib/i18n';
import useAiChat from '@features/ai-assistant/model/useAiChat.js';
import useAiLauncher from '@features/ai-assistant/model/useAiLauncher.js';
import AiChatLauncher from '@features/ai-assistant/ui/AiChatLauncher.jsx';
import AiChatWindow from './AiChatWindow.jsx';

const AiChatAssistant = ({ hidden = false, language, orderBridge = null }) => {
  const { language: preferredLanguage } = useTranslation('aiAssistant');
  const chat = useAiChat(language || preferredLanguage);
  const launcher = useAiLauncher({ hidden, onOpen: chat.focusInput });

  if (hidden) return null;

  return (
    <>
      {!launcher.isOpen && <AiChatLauncher copy={chat.copy} launcher={launcher} />}
      {launcher.isOpen && (
        <AiChatWindow
          copy={chat.copy}
          chat={chat}
          launcher={launcher}
          orderBridge={orderBridge}
        />
      )}
    </>
  );
};

export default AiChatAssistant;
