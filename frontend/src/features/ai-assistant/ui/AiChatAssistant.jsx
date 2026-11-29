import './AiChatAssistant.css';

import { useTranslation } from '@shared/lib/i18n';
import useAiChat from '../model/useAiChat.js';
import useAiLauncher from '../model/useAiLauncher.js';
import AiChatLauncher from './AiChatLauncher.jsx';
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
        <AiChatWindow copy={chat.copy} chat={chat} launcher={launcher} orderBridge={orderBridge} />
      )}
    </>
  );
};

export default AiChatAssistant;
