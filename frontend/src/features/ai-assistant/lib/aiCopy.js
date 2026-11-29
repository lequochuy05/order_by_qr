import { translations } from '@shared/lib/i18n';

export const AI_COPY = {
  vi: translations.vi.aiAssistant,
  en: translations.en.aiAssistant,
};

export const getAiCopy = (language) => AI_COPY[language] || AI_COPY.vi;

export const isWelcomeMessage = (message) =>
  Object.values(AI_COPY).some((copy) => copy.welcome === message);
